import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { signAccessToken, signRefreshToken } from '@/lib/auth';
import { seedFeedForNewUser } from '@/lib/feedSeeding';
import { applySignupScrapeFromUserCountry } from '@/lib/registerProfileScrape';

export const maxDuration = 120;

function normalizeLocation(loc) {
  if (!loc || typeof loc !== 'object') return null;
  const coords = Array.isArray(loc.coordinates) && loc.coordinates.length === 2
    ? [Number(loc.coordinates[0]) || 0, Number(loc.coordinates[1]) || 0]
    : [0, 0];
  return {
    type: 'Point',
    coordinates: coords,
    city: String(loc.city || '').trim(),
    country: String(loc.country || '').trim(),
    countryCode: String(loc.countryCode || '').trim(),
    placeId: String(loc.placeId || '').trim(),
    formattedAddress: String(loc.formattedAddress || '').trim(),
  };
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const {
      username,
      email,
      password,
      gender,
      dateOfBirth,
      partnerDateOfBirth,
      interestedIn,
      location: rawLocation,
      profileHeadline,
      agePreferenceMin,
      agePreferenceMax,
      turnOns,
      relationshipGoals,
      termsAccepted,
    } = body;

    if (!termsAccepted) {
      return NextResponse.json({ error: 'You must accept the terms to register.' }, { status: 400 });
    }

    const location = normalizeLocation(rawLocation);
    if (!location || !location.country) {
      return NextResponse.json({ error: 'Location with a country is required.' }, { status: 400 });
    }

    const dob = new Date(dateOfBirth);
    if (Number.isNaN(dob.getTime())) {
      return NextResponse.json({ error: 'Invalid date of birth.' }, { status: 400 });
    }
    const age = Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    if (age < 18) {
      return NextResponse.json({ error: 'You must be 18 or older to register.' }, { status: 400 });
    }

    const minA = Number(agePreferenceMin);
    const maxA = Number(agePreferenceMax);
    if (!Number.isFinite(minA) || !Number.isFinite(maxA) || minA < 18 || maxA > 99 || minA > maxA) {
      return NextResponse.json({ error: 'Invalid age preference range.' }, { status: 400 });
    }

    const headline = typeof profileHeadline === 'string' ? profileHeadline.trim() : '';
    if (headline.length < 10) {
      return NextResponse.json({ error: 'Profile headline must be at least 10 characters.' }, { status: 400 });
    }

    const existing = await User.findOne({ $or: [{ email: email?.toLowerCase?.() }, { username }] });
    if (existing) {
      return NextResponse.json({ error: 'Email or username already in use.' }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 12);

    const userPayload = {
      username: String(username).trim(),
      email: String(email).toLowerCase().trim(),
      password: hashed,
      gender,
      dateOfBirth: dob,
      interestedIn: Array.isArray(interestedIn) ? interestedIn : [],
      location,
      displayName: headline.slice(0, 120),
      profileHeadline: headline.slice(0, 500),
      agePreferenceMin: minA,
      agePreferenceMax: maxA,
      turnOns: Array.isArray(turnOns) ? turnOns.map(String).slice(0, 80) : [],
      relationshipGoals: Array.isArray(relationshipGoals) ? relationshipGoals.map(String).slice(0, 30) : [],
      lookingFor: Array.isArray(relationshipGoals) && relationshipGoals.length > 0
        ? relationshipGoals.slice(0, 3).join(', ')
        : '',
      interests: Array.isArray(turnOns) ? turnOns.map(String).slice(0, 40) : [],
      ageVerified: true,
      isOnline: true,
      profileComplete: true,
      termsAcceptedAt: new Date(),
    };

    if (gender === 'couple' && partnerDateOfBirth) {
      const partnerDob = new Date(partnerDateOfBirth);
      if (!Number.isNaN(partnerDob.getTime())) {
        const partnerAge = Math.floor((Date.now() - partnerDob.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
        if (partnerAge >= 18) {
          userPayload.partnerDateOfBirth = partnerDob;
        }
      }
    }

    let user = await User.create(userPayload);

    const payload = { id: user._id, username: user.username, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    user.refreshToken = refreshToken;
    await user.save();

    const createdUserId = user._id.toString();
    setTimeout(() => {
      (async () => {
        try {
          await connectDB();
          const fresh = await User.findById(createdUserId);
          if (!fresh) return;
          await applySignupScrapeFromUserCountry(fresh);
        } catch (scrapeErr) {
          console.error('applySignupScrapeFromUserCountry', scrapeErr);
        }

        try {
          await seedFeedForNewUser(createdUserId);
        } catch (seedErr) {
          console.error('seedFeedForNewUser', seedErr);
        }
      })().catch((err) => console.error('post-signup background tasks', err));
    }, 0);

    const res = NextResponse.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        displayName: user.displayName,
        bio: user.bio,
        profileHeadline: user.profileHeadline,
        location: user.location,
        agePreferenceMin: user.agePreferenceMin,
        agePreferenceMax: user.agePreferenceMax,
        turnOns: user.turnOns,
        relationshipGoals: user.relationshipGoals,
        interestedIn: user.interestedIn,
        interests: user.interests,
      },
      accessToken,
    }, { status: 201 });

    res.cookies.set('refreshToken', refreshToken, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict', maxAge: 7 * 24 * 60 * 60,
    });

    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
