import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

export async function GET(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const { searchParams } = new URL(req.url);
    const lat = parseFloat(searchParams.get('lat') || '0');
    const lng = parseFloat(searchParams.get('lng') || '0');
    const maxDistance = parseInt(searchParams.get('distance') || '50000'); // meters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;

    const currentUser = await User.findById(me.id);
    const blocked = currentUser.blockedUsers || [];

    // Mark all users as online (site is new — show everyone as active)
    await User.updateMany({ _id: { $nin: blocked } }, { isOnline: true });

    const query = {
      _id: { $ne: me.id, $nin: blocked },
      ageVerified: true,
      isSynthetic: { $ne: true },
    };

    if (currentUser.interestedIn?.length > 0) {
      query.gender = { $in: currentUser.interestedIn };
    }

    let users;
    if (lat && lng) {
      users = await User.find({
        ...query,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [lng, lat] },
            $maxDistance: maxDistance,
          },
        },
      })
        .select('-password -refreshToken -email')
        .skip((page - 1) * limit)
        .limit(limit);
    } else {
      users = await User.find(query)
        .select('-password -refreshToken -email')
        .sort({ isOnline: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    }

    return NextResponse.json(users);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
