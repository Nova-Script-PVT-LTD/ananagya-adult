import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Post from '@/models/Post';
import Notification from '@/models/Notification';
import { requireAuth } from '@/lib/auth';

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    const post = await Post.findById(id);
    if (!post) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });

    const liked = post.likes.includes(me.id);
    if (liked) {
      post.likes.pull(me.id);
    } else {
      post.likes.push(me.id);
      if (post.author.toString() !== me.id) {
        await Notification.create({ recipient: post.author, sender: me.id, type: 'like', post: post._id });
      }
    }
    await post.save();
    return NextResponse.json({ liked: !liked, count: post.likes.length });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
