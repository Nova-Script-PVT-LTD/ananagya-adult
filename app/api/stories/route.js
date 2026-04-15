import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { connectDB } from '@/lib/db';
import Story from '@/models/Story';
import { requireAuth } from '@/lib/auth';

async function saveFile(file) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = file.name.split('.').pop() || 'jpg';
  const filename = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads', 'stories');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/stories/${filename}`;
}

// GET /api/stories — fetch all active (non-expired) stories
export async function GET(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const stories = await Story.find({ expiresAt: { $gt: new Date() } })
      .sort({ createdAt: -1 })
      .populate('author', 'username avatar displayName isOnline');

    // Group by author
    const grouped = {};
    for (const s of stories) {
      const aid = s.author._id.toString();
      if (!grouped[aid]) grouped[aid] = { author: s.author, stories: [] };
      grouped[aid].stories.push({
        _id: s._id,
        media: s.media,
        caption: s.caption,
        bgColor: s.bgColor,
        viewers: s.viewers,
        createdAt: s.createdAt,
        expiresAt: s.expiresAt,
        seen: s.viewers.map((v) => v.toString()).includes(me.id),
      });
    }

    return NextResponse.json(Object.values(grouped));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/stories — create story
export async function POST(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const formData = await req.formData();
    const file = formData.get('media');
    const caption = formData.get('caption') || '';
    const bgColor = formData.get('bgColor') || 'from-red-600 to-red-800';
    const storyType = formData.get('type') || 'image';

    let media = { type: storyType };
    if (file && file.size > 0) {
      media.url = await saveFile(file);
      media.type = 'image';
    }

    const story = await Story.create({ author: me.id, media, caption, bgColor });
    await story.populate('author', 'username avatar displayName isOnline');

    return NextResponse.json(story, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
