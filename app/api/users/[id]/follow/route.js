import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Notification from '@/models/Notification';
import { requireAuth } from '@/lib/auth';

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    const target = await User.findById(id);
    if (!target) return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    if (me.id === id) return NextResponse.json({ error: 'Cannot follow yourself.' }, { status: 400 });

    const isFollowing = target.followers.includes(me.id);

    if (isFollowing) {
      await User.findByIdAndUpdate(id, { $pull: { followers: me.id } });
      await User.findByIdAndUpdate(me.id, { $pull: { following: id } });
      return NextResponse.json({ following: false });
    } else {
      await User.findByIdAndUpdate(id, { $addToSet: { followers: me.id } });
      await User.findByIdAndUpdate(me.id, { $addToSet: { following: id } });
      await Notification.create({ recipient: id, sender: me.id, type: 'follow' });
      return NextResponse.json({ following: true });
    }
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
