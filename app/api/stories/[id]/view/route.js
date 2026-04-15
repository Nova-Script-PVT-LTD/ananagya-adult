import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Story from '@/models/Story';
import { requireAuth } from '@/lib/auth';

// POST /api/stories/[id]/view — mark story as viewed
export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    await Story.findByIdAndUpdate(id, { $addToSet: { viewers: me.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
