import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';
import { requireAuth } from '@/lib/auth';

// GET /api/messages — list conversations
export async function GET(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const conversations = await Conversation.find({ participants: me.id })
      .sort({ updatedAt: -1 })
      .populate('participants', 'username avatar isOnline displayName')
      .populate('lastMessage');

    return NextResponse.json(conversations);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/messages — send message
export async function POST(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const { recipientId, content, conversationId } = await req.json();

    let conversation;
    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
    } else {
      conversation = await Conversation.findOne({
        participants: { $all: [me.id, recipientId], $size: 2 },
      });
      if (!conversation) {
        conversation = await Conversation.create({ participants: [me.id, recipientId] });
      }
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: me.id,
      content,
      readBy: [me.id],
    });

    conversation.lastMessage = message._id;
    await conversation.save();

    await message.populate('sender', 'username avatar');
    return NextResponse.json(message, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
