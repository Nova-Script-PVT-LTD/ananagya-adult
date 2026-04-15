import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Message from '@/models/Message';
import { requireAuth } from '@/lib/auth';

export async function GET(req, { params }) {
  try {
    const { conversationId } = await params;
    const me = await requireAuth(req);
    await connectDB();

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 30;

    const messages = await Message.find({
      conversation: conversationId,
      isDeleted: false,
    })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('sender', 'username avatar');

    await Message.updateMany(
      { conversation: conversationId, readBy: { $ne: me.id } },
      { $addToSet: { readBy: me.id } }
    );

    return NextResponse.json(messages.reverse());
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
