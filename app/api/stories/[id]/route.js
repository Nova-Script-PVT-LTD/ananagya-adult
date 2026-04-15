import { NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import path from 'path';
import { connectDB } from '@/lib/db';
import Story from '@/models/Story';
import { requireAuth } from '@/lib/auth';

// PATCH /api/stories/[id] — edit caption/bgColor
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    const story = await Story.findById(id);
    if (!story) return NextResponse.json({ error: 'Story not found.' }, { status: 404 });
    if (story.author.toString() !== me.id) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

    const { caption, bgColor } = await req.json();
    if (caption !== undefined) story.caption = caption;
    if (bgColor !== undefined) story.bgColor = bgColor;
    await story.save();
    await story.populate('author', 'username avatar displayName');

    return NextResponse.json(story);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/stories/[id]
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    const story = await Story.findById(id);
    if (!story) return NextResponse.json({ error: 'Story not found.' }, { status: 404 });
    if (story.author.toString() !== me.id) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

    // Delete file from disk
    if (story.media?.url) {
      try {
        await unlink(path.join(process.cwd(), 'public', story.media.url));
      } catch {}
    }

    await story.deleteOne();
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
