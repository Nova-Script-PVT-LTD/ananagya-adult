import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

export async function GET(req, { params }) {
  try {
    await connectDB();
    const user = await User.findById(params.id)
      .select('-password -refreshToken -stripeCustomerId')
      .populate('followers', 'username avatar isOnline')
      .populate('following', 'username avatar isOnline');
    if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const me = await requireAuth(req);
    if (me.id !== params.id) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

    await connectDB();
    const body = await req.json();
    const allowed = ['displayName', 'bio', 'avatar', 'coverPhoto', 'lookingFor', 'interests', 'location'];
    const update = {};
    for (const key of allowed) {
      if (body[key] !== undefined) update[key] = body[key];
    }

    const user = await User.findByIdAndUpdate(params.id, update, { new: true })
      .select('-password -refreshToken');
    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
