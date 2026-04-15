'use client';
import Link from 'next/link';
import { Circle } from 'lucide-react';

export default function OnlineUsers({ users = [] }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-red-100 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Circle className="w-2.5 h-2.5 fill-green-400 text-green-400" />
        <h3 className="text-sm font-semibold text-gray-700">Online Now</h3>
        <span className="ml-auto text-xs text-gray-400">{users.length}</span>
      </div>
      {users.length === 0 ? (
        <p className="text-xs text-gray-400">No one online right now.</p>
      ) : (
        <div className="space-y-2">
          {users.map((u) => (
            <div
              key={u._id}
              className="flex items-center gap-2 hover:bg-red-50 rounded-lg p-1.5 transition-colors group"
            >
              <Link
                href={`/profile/${u._id}`}
                className="flex flex-1 min-w-0 items-center gap-2.5"
              >
                <div className="relative flex-shrink-0">
                  {u.avatar ? (
                    <img src={u.avatar} alt={u.username} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white text-xs font-bold">
                      {u.username?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white" />
                </div>
                <p className="text-sm font-medium text-gray-800 truncate group-hover:text-red-500 transition-colors">
                  {u.displayName || u.username}
                </p>
              </Link>
              <Link
                href={`/chat?user=${u._id}`}
                className="text-xs text-red-500 opacity-0 group-hover:opacity-100 transition-opacity font-medium flex-shrink-0"
              >
                Chat
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
