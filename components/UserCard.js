'use client';
import Link from 'next/link';
import { MapPin, Circle } from 'lucide-react';

export default function UserCard({ user }) {
  return (
    <Link href={`/profile/${user._id}`} className="block bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="h-20 bg-gradient-to-r from-red-600 to-red-700 relative">
        {user.coverPhoto && <img src={user.coverPhoto} alt="" className="w-full h-full object-cover" />}
        <div className="absolute -bottom-6 left-4">
          {user.avatar ? (
            <img src={user.avatar} alt={user.username} className="w-12 h-12 rounded-full border-2 border-white object-cover" />
          ) : (
            <div className="w-12 h-12 rounded-full border-2 border-white bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-bold text-lg">
              {user.username?.[0]?.toUpperCase()}
            </div>
          )}
        </div>
        {user.isOnline && (
          <div className="absolute bottom-1 right-2 flex items-center gap-1 text-xs text-white">
            <Circle className="w-2 h-2 fill-green-400 text-green-400" />
            <span>Online</span>
          </div>
        )}
      </div>

      <div className="pt-8 px-4 pb-4">
        <p className="font-semibold text-gray-900">{user.displayName || user.username}</p>
        <p className="text-xs text-gray-500">@{user.username}</p>
        {user.location?.city && (
          <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3" />
            {user.location.city}
          </p>
        )}
        {user.bio && <p className="text-xs text-gray-600 mt-2 line-clamp-2">{user.bio}</p>}
      </div>
    </Link>
  );
}
