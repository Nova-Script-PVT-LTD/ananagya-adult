'use client';
import { useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import useAuthStore from '@/store/authStore';

export default function SuggestedUsers({ users = [] }) {
  const { accessToken } = useAuthStore();
  const [followed, setFollowed] = useState({});

  const handleFollow = async (id) => {
    try {
      await axios.post(`/api/users/${id}/follow`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setFollowed((prev) => ({ ...prev, [id]: true }));
    } catch {}
  };

  if (!users.length) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-red-100 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Suggested for you</h3>
      <div className="space-y-3">
        {users.slice(0, 5).map((u) => (
          <div key={u._id} className="flex items-center gap-3">
            <Link href={`/profile/${u._id}`} className="flex-shrink-0">
              {u.avatar ? (
                <img src={u.avatar} alt={u.username} className="w-9 h-9 rounded-full object-cover" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white text-sm font-bold">
                  {u.username?.[0]?.toUpperCase()}
                </div>
              )}
            </Link>
            <div className="flex-1 min-w-0">
              <Link href={`/profile/${u._id}`}>
                <p className="text-sm font-semibold text-gray-900 truncate hover:underline">{u.displayName || u.username}</p>
              </Link>
              <p className="text-xs text-gray-400 truncate">@{u.username}</p>
            </div>
            {followed[u._id] ? (
              <span className="text-xs text-gray-400">Following</span>
            ) : (
              <button
                onClick={() => handleFollow(u._id)}
                className="text-xs font-semibold text-red-500 hover:text-red-800 transition-colors"
              >
                Follow
              </button>
            )}
          </div>
        ))}
      </div>
      <Link href="/discover" className="block mt-4 text-xs text-red-500 hover:underline">
        See all →
      </Link>
    </div>
  );
}
