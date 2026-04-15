'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Share2, MoreHorizontal, Bookmark } from 'lucide-react';
import axios from 'axios';
import useAuthStore from '@/store/authStore';
import { formatDistanceToNow } from '@/lib/utils';

export default function PostCard({ post }) {
  const { user, accessToken } = useAuthStore();
  const [liked, setLiked] = useState(post.likes?.includes(user?.id));
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(post.comments || []);
  const [saved, setSaved] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const handleLike = async () => {
    if (!user) return;
    setLiked((prev) => !prev);
    setLikeCount((prev) => liked ? prev - 1 : prev + 1);
    try {
      const { data } = await axios.post(`/api/posts/${post._id}/like`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setLiked(data.liked);
      setLikeCount(data.count);
    } catch {
      setLiked((prev) => !prev);
      setLikeCount((prev) => liked ? prev + 1 : prev - 1);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const { data } = await axios.post(`/api/posts/${post._id}/comments`, { content: comment }, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setComments((prev) => [...prev, data]);
      setComment('');
    } catch {}
  };

  return (
    <>
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox} alt="" className="max-w-full max-h-full rounded-lg object-contain" />
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <Link href={`/profile/${post.author?._id}`} className="flex items-center gap-3">
            {post.author?.avatar ? (
              <img src={post.author.avatar} alt={post.author.username} className="w-10 h-10 rounded-full object-cover ring-2 ring-red-300" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-bold">
                {post.author?.username?.[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold text-sm text-gray-900 hover:text-red-700 transition-colors">
                {post.author?.displayName || post.author?.username}
              </p>
              <p className="text-xs text-gray-400">{formatDistanceToNow(post.createdAt)}</p>
            </div>
          </Link>
          <button className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        {post.content && (
          <p className="px-4 pb-3 text-gray-800 text-sm leading-relaxed">{post.content}</p>
        )}

        {post.images?.length > 0 && (
          <div className={`grid gap-0.5 ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {post.images.slice(0, 4).map((img, i) => (
              <div
                key={i}
                className={`relative overflow-hidden cursor-pointer ${post.images.length === 3 && i === 0 ? 'row-span-2' : ''}`}
                onClick={() => setLightbox(img.url)}
              >
                <img
                  src={img.url}
                  alt=""
                  className="w-full object-cover hover:opacity-95 transition-opacity"
                  style={{ maxHeight: post.images.length === 1 ? '400px' : '200px' }}
                />
                {i === 3 && post.images.length > 4 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl">
                    +{post.images.length - 4}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {likeCount > 0 && (
          <div className="px-4 pt-3 flex items-center gap-1">
            <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
              <Heart className="w-3 h-3 text-white fill-white" />
            </div>
            <span className="text-xs text-gray-500 ml-1">{likeCount} {likeCount === 1 ? 'like' : 'likes'}</span>
            {comments.length > 0 && (
              <span className="text-xs text-gray-400 ml-auto">{comments.length} comments</span>
            )}
          </div>
        )}

        <div className="px-4 py-2 flex items-center gap-1 border-t border-red-50 mt-2">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
              liked ? 'text-red-500 bg-red-50' : 'text-gray-500 hover:bg-red-50 hover:text-red-400'
            }`}
          >
            <Heart className={`w-5 h-5 transition-transform ${liked ? 'fill-red-600 scale-110' : ''}`} />
            Like
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors flex-1 justify-center"
          >
            <MessageCircle className="w-5 h-5" />
            Comment
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors flex-1 justify-center">
            <Share2 className="w-5 h-5" />
            Share
          </button>
          <button
            onClick={() => setSaved(!saved)}
            className={`p-2 rounded-lg transition-colors ${saved ? 'text-red-500' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}
          >
            <Bookmark className={`w-5 h-5 ${saved ? 'fill-red-600' : ''}`} />
          </button>
        </div>

        {showComments && (
          <div className="border-t border-red-50 px-4 pb-4">
            {comments.length > 0 && (
              <div className="space-y-3 mt-3 max-h-48 overflow-y-auto">
                {comments.map((c) => (
                  <div key={c._id} className="flex gap-2.5">
                    {c.author?.avatar ? (
                      <img src={c.author.avatar} alt={c.author.username} className="w-7 h-7 rounded-full object-cover flex-shrink-0 mt-0.5" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                        {c.author?.username?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <div className="bg-red-50 rounded-2xl px-3 py-2 flex-1">
                      <span className="font-semibold text-xs text-gray-800">{c.author?.username} </span>
                      <span className="text-xs text-gray-600">{c.content}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {user && (
              <form onSubmit={handleComment} className="flex gap-2 mt-3">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.username} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {user.username?.[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1 flex gap-2">
                  <input
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 text-sm bg-red-50 border border-red-100 rounded-full px-4 py-1.5 focus:outline-none focus:border-red-400 focus:bg-white transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!comment.trim()}
                    className="text-sm text-red-500 font-semibold hover:text-red-800 disabled:opacity-40 transition-colors"
                  >
                    Post
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </>
  );
}
