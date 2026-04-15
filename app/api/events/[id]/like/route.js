import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Event from '@/models/Event';
import { requireAuth } from '@/lib/auth';

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    const event = await Event.findById(id);
    if (!event) return NextResponse.json({ error: 'Event not found.' }, { status: 404 });

    const liked = event.likes.includes(me.id);
    if (liked) event.likes.pull(me.id);
    else event.likes.push(me.id);
    await event.save();

    return NextResponse.json({ liked: !liked, count: event.likes.length });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
