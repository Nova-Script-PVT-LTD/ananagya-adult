import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Post from '@/models/Post';

function normalizeCountryParam(c) {
  return String(c || '').trim().toLowerCase();
}

function mapRowsToPhotos(rows) {
  const seen = new Set();
  const photos = [];
  for (const row of rows) {
    const url = row.images?.url;
    if (typeof url !== 'string' || seen.has(url)) continue;
    seen.add(url);
    photos.push({
      _id: `${row._id}-${photos.length}`,
      url,
      postId: row._id,
      owner: {
        _id: row.author,
        username: row.authorDoc?.username,
        avatar: row.authorDoc?.avatar,
        displayName: row.authorDoc?.displayName,
      },
    });
  }
  return photos;
}

function baseStages(countryNorm) {
  const stages = [
    { $match: { visibility: 'public', 'images.0': { $exists: true } } },
    {
      $lookup: {
        from: 'users',
        localField: 'author',
        foreignField: '_id',
        as: 'authorDoc',
      },
    },
    { $unwind: '$authorDoc' },
    { $match: { 'authorDoc.isSynthetic': { $ne: true } } },
  ];

  if (countryNorm) {
    stages.push({
      $match: {
        $expr: {
          $or: [
            {
              $eq: [
                { $toLower: { $trim: { input: { $ifNull: ['$feedRegionCountry', ''] } } } },
                countryNorm,
              ],
            },
            {
              $eq: [
                { $toLower: { $trim: { input: { $ifNull: ['$authorDoc.location.country', ''] } } } },
                countryNorm,
              ],
            },
          ],
        },
      },
    });
  }

  stages.push(
    { $unwind: '$images' },
    {
      $match: {
        'images.url': { $exists: true, $nin: [null, ''] },
      },
    }
  );

  return stages;
}

/**
 * GET /api/gallery
 * - ?country=… — filter posts by `feedRegionCountry` or author’s `location.country` (case-insensitive).
 * - Pagination: ?page=1&limit=24 — sorted by post `createdAt` desc; response `{ items, total, page, limit, hasMore }`.
 * - No `page`: random sample (optional `limit`), legacy array response for sidebar.
 */
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const countryRaw = searchParams.get('country')?.trim();
    const countryNorm = countryRaw ? normalizeCountryParam(countryRaw) : null;

    const limit = Math.min(parseInt(searchParams.get('limit') || '18', 10), 96);
    const pageParam = searchParams.get('page');
    const usePagination = pageParam != null && pageParam !== '';

    if (usePagination) {
      const page = Math.max(1, parseInt(pageParam, 10) || 1);
      const skip = (page - 1) * limit;

      const stages = baseStages(countryNorm);

      const facet = await Post.aggregate([
        ...stages,
        {
          $facet: {
            total: [{ $count: 'n' }],
            data: [{ $sort: { createdAt: -1 } }, { $skip: skip }, { $limit: limit }],
          },
        },
      ]);

      const f = facet[0] || { total: [], data: [] };
      const total = f.total[0]?.n ?? 0;
      const rows = f.data || [];
      const items = mapRowsToPhotos(rows);

      return NextResponse.json({
        items,
        total,
        page,
        limit,
        hasMore: skip + items.length < total,
      });
    }

    const pool = Math.min(250, Math.max(limit * 8, 40));
    const rows = await Post.aggregate([
      ...baseStages(countryNorm),
      { $sample: { size: pool } },
    ]);

    const photos = mapRowsToPhotos(rows).slice(0, limit);
    return NextResponse.json(photos);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
