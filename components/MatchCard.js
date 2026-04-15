'use client';
import { useState } from 'react';
import Link from 'next/link';
import { MapPin, Circle, MessageCircle, UserPlus, Check } from 'lucide-react';
import axios from 'axios';
import useAuthStore from '@/store/authStore';
import { getAge } from '@/lib/utils';

export default function MatchCard({ user }) {
  const { accessToken } = useAuthStore();
  const [followed, setFollowed] = useState(false);

  const handleFollow = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/users/${user._id}/follow`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setFollowed(true);
    } catch {}
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-red-100 overflow-hidden hover:shadow-md transition-shadow group">
      <Link href={`/profile/${user._id}`} className="block relative">
        <div className="h-52 bg-gradient-to-br from-red-600 to-red-700 overflow-hidden">
          {user.avatar ? (
            <img src={user.avatar} alt={user.username} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-red-300 text-6xl font-bold opacity-40">
              {user.username?.[0]?.toUpperCase()}
            </div>
          )}
        </div>
        {user.isOnline && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 text-xs font-medium text-green-600">
            <Circle className="w-2 h-2 fill-green-500 text-green-500" />
            Online
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-3 left-3 text-white">
          <p className="font-bold text-base leading-tight">
            {user.displayName || user.username}
            {user.dateOfBirth && <span className="font-normal text-sm ml-1">{getAge(user.dateOfBirth)}</span>}
          </p>
          {user.location?.city && (
            <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />{user.location.city}
            </p>
          )}
        </div>
      </Link>

      <div className="p-3 flex gap-2">
        <Link
          href={`/chat?user=${user._id}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-red-400 text-red-700 text-sm font-medium hover:bg-red-50 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          Message
        </Link>
        <button
          onClick={handleFollow}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-medium transition-colors ${
            followed
              ? 'bg-gray-100 text-gray-500'
              : 'bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-600 hover:to-red-700'
          }`}
        >
          {followed ? <Check className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          {followed ? 'Following' : 'Follow'}
        </button>
      </div>
    </div>
  );
}
