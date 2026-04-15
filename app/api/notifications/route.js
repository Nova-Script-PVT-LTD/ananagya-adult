import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Notification from '@/models/Notification';
import { requireAuth } from '@/lib/auth';

export async function GET(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const notifications = await Notification.find({ recipient: me.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('sender', 'username avatar')
      .populate('post', 'content images');

    return NextResponse.json(notifications);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();
    await Notification.updateMany({ recipient: me.id, isRead: false }, { isRead: true });
    return NextResponse.json({ message: 'Marked all as read.' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
