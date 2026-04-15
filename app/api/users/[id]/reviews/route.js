import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Review from '@/models/Review';
import Notification from '@/models/Notification';
import { getTokenFromHeader, requireAuth, verifyAccessToken } from '@/lib/auth';

const REVIEWER_FIELDS = 'username displayName avatar';

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectDB();

    const user = await User.findById(id).select('_id');
    if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 });

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    const [agg] = await Review.aggregate([
      { $match: { reviewee: new mongoose.Types.ObjectId(id) } },
      { $group: { _id: null, averageRating: { $avg: '$rating' }, total: { $sum: 1 } } },
    ]);
    const total = agg?.total || 0;
    const averageRating = agg?.averageRating != null ? Math.round(agg.averageRating * 10) / 10 : null;

    const reviews = await Review.find({ reviewee: id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('reviewer', REVIEWER_FIELDS)
      .lean();

    let viewerReview = null;
    const token = getTokenFromHeader(req);
    if (token) {
      try {
        const me = verifyAccessToken(token);
        const mine = await Review.findOne({ reviewee: id, reviewer: me.id })
          .populate('reviewer', REVIEWER_FIELDS)
          .lean();
        viewerReview = mine;
      } catch {
        // invalid token — ignore
      }
    }

    return NextResponse.json({
      reviews,
      page,
      limit,
      total,
      totalPages: total ? Math.ceil(total / limit) : 0,
      averageRating,
      viewerReview,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    if (me.id === id) {
      return NextResponse.json({ error: 'You cannot review yourself.' }, { status: 400 });
    }

    const target = await User.findById(id);
    if (!target) return NextResponse.json({ error: 'User not found.' }, { status: 404 });

    const body = await req.json();
    const rating = Number(body.rating);
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 2000) : '';

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5.' }, { status: 400 });
    }

    try {
      const review = await Review.create({
        reviewee: id,
        reviewer: me.id,
        rating,
        text,
      });
      await review.populate('reviewer', REVIEWER_FIELDS);

      await Notification.create({
        recipient: id,
        sender: me.id,
        type: 'review',
        message: text ? text.slice(0, 120) : `Rated you ${rating}★`,
      });

      return NextResponse.json(review, { status: 201 });
    } catch (e) {
      if (e?.code === 11000) {
        return NextResponse.json(
          { error: 'You already left a review for this user. You can update it instead.' },
          { status: 409 }
        );
      }
      throw e;
    }
  } catch (err) {
    if (err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    const body = await req.json();
    const rating = body.rating !== undefined ? Number(body.rating) : undefined;
    const text = body.text !== undefined ? String(body.text).trim().slice(0, 2000) : undefined;

    const update = {};
    if (rating !== undefined) {
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        return NextResponse.json({ error: 'Rating must be between 1 and 5.' }, { status: 400 });
      }
      update.rating = rating;
    }
    if (text !== undefined) update.text = text;

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 });
    }

    const review = await Review.findOneAndUpdate(
      { reviewee: id, reviewer: me.id },
      { $set: update },
      { new: true }
    ).populate('reviewer', REVIEWER_FIELDS);

    if (!review) return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
    return NextResponse.json(review);
  } catch (err) {
    if (err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    const result = await Review.deleteOne({ reviewee: id, reviewer: me.id });
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
