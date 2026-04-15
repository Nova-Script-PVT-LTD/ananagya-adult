import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

// POST /api/subscription — activate premium (demo: no real payment)
export async function POST(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();

    const { plan } = await req.json(); // 'premium' | 'vip'

    const daysMap = { premium: 30, vip: 30 };
    const days = daysMap[plan] || 30;
    const expiry = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    const user = await User.findByIdAndUpdate(
      me.id,
      { isPremium: true, premiumExpiry: expiry },
      { new: true }
    ).select('-password -refreshToken');

    return NextResponse.json({ success: true, isPremium: user.isPremium, premiumExpiry: user.premiumExpiry });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// GET /api/subscription — check status
export async function GET(req) {
  try {
    const me = await requireAuth(req);
    await connectDB();
    const user = await User.findById(me.id).select('isPremium premiumExpiry');
    // Auto-expire
    if (user.isPremium && user.premiumExpiry && new Date() > user.premiumExpiry) {
      user.isPremium = false;
      await user.save();
    }
    return NextResponse.json({ isPremium: user.isPremium, premiumExpiry: user.premiumExpiry });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
