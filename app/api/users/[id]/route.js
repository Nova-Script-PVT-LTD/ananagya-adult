import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';
import { applyLocationScrapeForLocationChange } from '@/lib/registerProfileScrape';

export const maxDuration = 120;

async function saveUploadedFile(file, subfolder) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = file.name.split('.').pop() || 'jpg';
  const filename = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads', subfolder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/${subfolder}/${filename}`;
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    // Keep user marked as online when their profile is accessed
    const user = await User.findByIdAndUpdate(
      id,
      { isOnline: true },
      { new: true }
    )
      .select('-password -refreshToken -stripeCustomerId')
      .populate('followers', 'username avatar isOnline')
      .populate('following', 'username avatar isOnline');
    if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    if (me.id !== id) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

    await connectDB();

    const contentType = req.headers.get('content-type') || '';
    const update = {};
    let prevCountry = null;
    let bodyJson = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const avatarFile = formData.get('avatar');
      const coverFile = formData.get('coverPhoto');

      if (avatarFile && avatarFile.size > 0) {
        update.avatar = await saveUploadedFile(avatarFile, 'avatars');
      }
      if (coverFile && coverFile.size > 0) {
        update.coverPhoto = await saveUploadedFile(coverFile, 'covers');
      }

      const textFields = ['displayName', 'bio', 'lookingFor', 'profileHeadline',
        'sexuality', 'genderExpression', 'ethnicity', 'personalityType',
        'relationshipStatus', 'job', 'starSign', 'nationality', 'pronouns',
        'smoking', 'drinking', 'drugs', 'diet', 'exercise', 'meetAt',
        'safeSex', 'bodyType', 'height', 'tattoos', 'piercings',
        'eyeColor', 'hairColor', 'bodyHair'];
      for (const f of textFields) {
        const val = formData.get(f);
        if (val !== null) update[f] = val;
      }
      const interests = formData.get('interests');
      if (interests !== null) {
        update.interests = interests.split(',').map((s) => s.trim()).filter(Boolean);
      }
      const turnOns = formData.get('turnOns');
      if (turnOns !== null) {
        update.turnOns = turnOns.split(',').map((s) => s.trim()).filter(Boolean);
      }
      const relationshipGoals = formData.get('relationshipGoals');
      if (relationshipGoals !== null) {
        update.relationshipGoals = relationshipGoals.split(',').map((s) => s.trim()).filter(Boolean);
      }
      const ageMin = formData.get('agePreferenceMin');
      const ageMax = formData.get('agePreferenceMax');
      if (ageMin !== null) update.agePreferenceMin = Math.min(99, Math.max(18, parseInt(ageMin, 10) || 18));
      if (ageMax !== null) update.agePreferenceMax = Math.min(99, Math.max(18, parseInt(ageMax, 10) || 99));
    } else {
      bodyJson = await req.json();
      if (bodyJson.location !== undefined) {
        const before = await User.findById(id).select('location').lean();
        prevCountry = before?.location?.country?.trim() ?? '';
        const L = bodyJson.location;
        update.location = {
          type: 'Point',
          coordinates: Array.isArray(L.coordinates) && L.coordinates.length === 2
            ? [Number(L.coordinates[0]) || 0, Number(L.coordinates[1]) || 0]
            : [0, 0],
          city: L.city != null ? String(L.city) : '',
          country: L.country != null ? String(L.country) : '',
          countryCode: L.countryCode != null ? String(L.countryCode) : '',
          placeId: L.placeId != null ? String(L.placeId) : '',
          formattedAddress: L.formattedAddress != null ? String(L.formattedAddress) : '',
        };
      }
      const allowed = [
        'displayName', 'bio', 'lookingFor', 'interests', 'profileHeadline',
        'agePreferenceMin', 'agePreferenceMax', 'turnOns', 'relationshipGoals', 'interestedIn',
        'sexuality', 'genderExpression', 'ethnicity', 'personalityType',
        'relationshipStatus', 'job', 'starSign', 'nationality', 'pronouns',
        'smoking', 'drinking', 'drugs', 'diet', 'exercise', 'meetAt',
        'safeSex', 'bodyType', 'height', 'tattoos', 'piercings',
        'eyeColor', 'hairColor', 'bodyHair',
      ];
      for (const key of allowed) {
        if (bodyJson[key] !== undefined) update[key] = bodyJson[key];
      }
    }

    const user = await User.findByIdAndUpdate(id, update, { new: true })
      .select('-password -refreshToken');

    if (bodyJson?.location !== undefined) {
      const nextCountry = user.location?.country?.trim() ?? '';
      if (prevCountry !== nextCountry && nextCountry) {
        try {
          await applyLocationScrapeForLocationChange(user);
        } catch (scrapeErr) {
          console.error('applyLocationScrapeForLocationChange', scrapeErr);
        }
      }
    }

    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
