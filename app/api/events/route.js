import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Event from '@/models/Event';
import { requireAuth } from '@/lib/auth';

// GET /api/events — paginated feed
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const author = searchParams.get('author');
    const limit = 10;

    const query = author ? { author } : {};

    const events = await Event.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'username avatar displayName isOnline');

    return NextResponse.json(events);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/events — create event
export async function POST(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const body = await req.json();

    const event = await Event.create({ ...body, author: me.id });
    await event.populate('author', 'username avatar displayName isOnline');

    return NextResponse.json(event, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
