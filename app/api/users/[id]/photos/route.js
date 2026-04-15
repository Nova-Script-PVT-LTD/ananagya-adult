import { NextResponse } from 'next/server';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

async function saveUploadedFile(file) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = file.name.split('.').pop() || 'jpg';
  const filename = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads', 'gallery');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/gallery/${filename}`;
}

// POST /api/users/[id]/photos — upload photos to gallery
export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    if (me.id !== id) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

    await connectDB();

    const formData = await req.formData();
    const files = formData.getAll('photos');
    const isPrivate = formData.get('isPrivate') === 'true';

    const newPhotos = [];
    for (const file of files) {
      if (file && file.size > 0) {
        const url = await saveUploadedFile(file);
        newPhotos.push({ url, publicId: url, isPrivate });
      }
    }

    if (newPhotos.length === 0) {
      return NextResponse.json({ error: 'No valid files uploaded.' }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $push: { photos: { $each: newPhotos } } },
      { new: true }
    ).select('photos');

    return NextResponse.json(user.photos);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/users/[id]/photos — remove a photo by publicId
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    if (me.id !== id) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

    await connectDB();
    const { photoId } = await req.json();

    const user = await User.findById(id).select('photos');
    const photo = user.photos.id(photoId);
    if (!photo) return NextResponse.json({ error: 'Photo not found.' }, { status: 404 });

    // Delete file from disk
    try {
      const filePath = path.join(process.cwd(), 'public', photo.url);
      await unlink(filePath);
    } catch {}

    await User.findByIdAndUpdate(id, { $pull: { photos: { _id: photoId } } });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
