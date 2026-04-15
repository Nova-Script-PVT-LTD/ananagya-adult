import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Post from '@/models/Post';
import Comment from '@/models/Comment';
import Notification from '@/models/Notification';
import { requireAuth } from '@/lib/auth';

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const comments = await Comment.find({ post: id })
      .sort({ createdAt: -1 })
      .populate('author', 'username avatar');
    return NextResponse.json(comments);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const me = await requireAuth(req);
    await connectDB();

    const { content } = await req.json();
    const comment = await Comment.create({ post: id, author: me.id, content });
    await Post.findByIdAndUpdate(id, { $push: { comments: comment._id } });
    await comment.populate('author', 'username avatar');

    const post = await Post.findById(id);
    if (post && post.author.toString() !== me.id) {
      await Notification.create({ recipient: post.author, sender: me.id, type: 'comment', post: post._id });
    }

    return NextResponse.json(comment, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
