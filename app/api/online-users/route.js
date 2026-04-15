import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

/**
 * Online sidebar: real members who are online, randomized.
 * Does not apply discover gender filters so new signups and all genders can appear.
 */
export async function GET(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '8', 10), 24);
    const poolSize = Math.min(120, Math.max(limit * 8, 40));

    await User.findByIdAndUpdate(me.id, { isOnline: true });

    const currentUser = await User.findById(me.id).select('blockedUsers');
    const blocked = (currentUser?.blockedUsers || []).map((id) =>
      typeof id === 'string' ? new mongoose.Types.ObjectId(id) : id
    );
    const meOid = new mongoose.Types.ObjectId(String(me.id));

    const match = {
      _id: { $nin: [meOid, ...blocked] },
      isOnline: true,
      isSynthetic: { $ne: true },
      ageVerified: true,
    };

    const users = await User.aggregate([
      { $match: match },
      { $sample: { size: poolSize } },
      {
        $project: {
          username: 1,
          avatar: 1,
          displayName: 1,
        },
      },
    ]);

    return NextResponse.json(users.slice(0, limit));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
