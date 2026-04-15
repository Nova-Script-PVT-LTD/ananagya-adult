import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import Post from '@/models/Post';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';
import { scorePostForViewer } from '@/lib/feedRanking';
import { ensureGlobalFeedPool, seedInterestBurstForUser } from '@/lib/feedSeeding';
import { sanitizePostForFeedResponse } from '@/lib/feedDataset';

let lastFeedEnsure = 0;
const FEED_ENSURE_MS = 8000;

async function saveUploadedFile(file, subfolder = 'posts') {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = file.name.split('.').pop() || 'jpg';
  const filename = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads', subfolder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/${subfolder}/${filename}`;
}

const FEED_POOL = 280;
const PAGE_SIZE = 10;

// GET /api/posts — personalized feed (interest + location) or profile author list
export async function GET(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const authorFilter = searchParams.get('author');

    const populateAuthor = {
      path: 'author',
      select: 'username avatar isOnline displayName isSynthetic location',
    };

    if (!authorFilter) {
      const now = Date.now();
      if (now - lastFeedEnsure > FEED_ENSURE_MS) {
        lastFeedEnsure = now;
        void ensureGlobalFeedPool().catch(() => {});
      }
    }

    if (authorFilter) {
      if (!mongoose.Types.ObjectId.isValid(authorFilter)) {
        return NextResponse.json([]);
      }
      const posts = await Post.find({ author: authorFilter, visibility: 'public' })
        .sort({ createdAt: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .populate(populateAuthor)
        .lean();
      return NextResponse.json(
        posts.map((p) => sanitizePostForFeedResponse({ ...p, comments: [] }))
      );
    }

    const viewerId = typeof me.id === 'string' ? me.id : String(me.id);
    const viewerDoc = await User.findById(viewerId)
      .select(
        'following turnOns relationshipGoals interests interestedIn location isSynthetic feedInterestBurstAt'
      )
      .lean();
    const viewer = viewerDoc || {
      following: [],
      turnOns: [],
      relationshipGoals: [],
      interests: [],
      interestedIn: [],
      location: {},
    };

    const followingIds = (viewer.following || []).map((id) => id.toString());
    const query = {
      $or: [{ visibility: 'public' }, { author: { $in: followingIds } }],
    };

    async function loadFeedPosts() {
      return Post.find(query)
        .sort({ createdAt: -1 })
        .limit(FEED_POOL)
        .populate(populateAuthor)
        .lean();
    }

    let posts = await loadFeedPosts();

    if (posts.length === 0) {
      try {
        await ensureGlobalFeedPool();
        posts = await loadFeedPosts();
      } catch (seedErr) {
        console.error('ensureGlobalFeedPool', seedErr);
      }
    }

    if (posts.length === 0 && viewerDoc && !viewerDoc.isSynthetic) {
      try {
        await seedInterestBurstForUser(viewerId);
        posts = await loadFeedPosts();
      } catch (burstErr) {
        console.error('seedInterestBurstForUser', burstErr);
      }
    }

    const scored = posts.map((p) => ({
      post: p,
      s: scorePostForViewer(p, viewer),
    }));
    scored.sort((a, b) => b.s - a.s);

    const skip = (page - 1) * PAGE_SIZE;
    const slice = scored
      .slice(skip, skip + PAGE_SIZE)
      .map((x) => sanitizePostForFeedResponse({ ...x.post, comments: [] }));

    return NextResponse.json(slice);
  } catch (err) {
    console.error('GET /api/posts', err);
    return NextResponse.json(
      { error: err?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// POST /api/posts — create post (multipart/form-data)
export async function POST(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const formData = await req.formData();
    const content = formData.get('content') || '';
    const imageFiles = formData.getAll('images');

    const savedImages = [];
    for (const file of imageFiles) {
      if (file && file.size > 0) {
        const url = await saveUploadedFile(file, 'posts');
        savedImages.push({ url, publicId: url });
      }
    }

    const author = await User.findById(me.id).select('location turnOns interests');

    const discoveryTags = [];
    if (author?.turnOns?.length) {
      for (const t of author.turnOns.slice(0, 6)) {
        discoveryTags.push(String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
      }
    }
    if (author?.interests?.length) {
      for (const t of author.interests.slice(0, 4)) {
        const s = String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (s && !discoveryTags.includes(s)) discoveryTags.push(s);
      }
    }

    const post = await Post.create({
      author: me.id,
      content,
      images: savedImages,
      visibility: 'public',
      discoveryTags: discoveryTags.slice(0, 12),
      feedRegionCountry: author?.location?.country || '',
      feedRegionCity: author?.location?.city || '',
    });

    await post.populate('author', 'username avatar displayName isOnline isSynthetic');
    return NextResponse.json(post, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
