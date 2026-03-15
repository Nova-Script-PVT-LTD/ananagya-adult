import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { verifyRefreshToken } from '@/lib/auth';

export async function POST(req) {
  try {
    const token = req.cookies.get('refreshToken')?.value;
    if (token) {
      const payload = verifyRefreshToken(token);
      await connectDB();
      await User.findByIdAndUpdate(payload.id, { refreshToken: null, isOnline: false });
    }
  } catch {}

  const res = NextResponse.json({ message: 'Logged out.' });
  res.cookies.delete('refreshToken');
  return res;
}
