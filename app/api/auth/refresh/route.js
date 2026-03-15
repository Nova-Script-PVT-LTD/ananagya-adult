import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { signAccessToken, verifyRefreshToken } from '@/lib/auth';

export async function POST(req) {
  try {
    const token = req.cookies.get('refreshToken')?.value;
    if (!token) return NextResponse.json({ error: 'No refresh token.' }, { status: 401 });

    const payload = verifyRefreshToken(token);
    await connectDB();
    const user = await User.findById(payload.id);
    if (!user || user.refreshToken !== token) {
      return NextResponse.json({ error: 'Invalid refresh token.' }, { status: 401 });
    }

    const accessToken = signAccessToken({ id: user._id, username: user.username, role: user.role });
    return NextResponse.json({ accessToken });
  } catch {
    return NextResponse.json({ error: 'Invalid token.' }, { status: 401 });
  }
}
