'use client';
import Link from 'next/link';
import useAuthStore from '@/store/authStore';

export default function ProfileCard() {
  const { user } = useAuthStore();
  if (!user) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
      <div className="h-16 bg-gradient-to-r from-red-600 to-red-700">
        {user.coverPhoto && <img src={user.coverPhoto} alt="" className="w-full h-full object-cover" />}
      </div>
      <div className="px-4 pb-4">
        <div className="-mt-7 mb-3">
          {user.avatar ? (
            <img src={user.avatar} alt={user.username} className="w-14 h-14 rounded-full border-3 border-white object-cover shadow" />
          ) : (
            <div className="w-14 h-14 rounded-full border-3 border-white bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white text-xl font-bold shadow">
              {user.username?.[0]?.toUpperCase()}
            </div>
          )}
        </div>
        <p className="font-bold text-gray-900">{user.displayName || user.username}</p>
        <p className="text-xs text-gray-400 mb-3">@{user.username}</p>
        {user.bio && <p className="text-xs text-gray-600 mb-3 line-clamp-2">{user.bio}</p>}
        <div className="flex gap-4 text-center border-t border-red-50 pt-3">
          <div className="flex-1">
            <p className="font-bold text-gray-900 text-sm">{user.followersCount || 0}</p>
            <p className="text-xs text-gray-400">Followers</p>
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-900 text-sm">{user.followingCount || 0}</p>
            <p className="text-xs text-gray-400">Following</p>
          </div>
        </div>
        <Link
          href={`/profile/${user.id}`}
          className="mt-3 block text-center text-xs font-semibold text-red-500 hover:underline"
        >
          View my profile →
        </Link>
      </div>
    </div>
  );
}
