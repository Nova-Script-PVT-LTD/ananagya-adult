'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import useAuthStore from '@/store/authStore';
import { Heart, MessageCircle, UserPlus, Bell, Star } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from '@/lib/utils';

const icons = {
  like: <Heart className="w-4 h-4 text-red-500" />,
  comment: <MessageCircle className="w-4 h-4 text-blue-500" />,
  follow: <UserPlus className="w-4 h-4 text-green-500" />,
  message: <MessageCircle className="w-4 h-4 text-red-500" />,
  review: <Star className="w-4 h-4 text-amber-500" />,
  system: <Bell className="w-4 h-4 text-gray-500" />,
};

const messages = {
  like: 'liked your post',
  comment: 'commented on your post',
  follow: 'started following you',
  message: 'sent you a message',
  review: 'left you a review',
  system: 'System notification',
};

export default function NotificationsPage() {
  const { accessToken } = useAuthStore();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    axios.get('/api/notifications', { headers: { Authorization: `Bearer ${accessToken}` } })
      .then(({ data }) => {
        setNotifications(data);
        // Mark all as read
        axios.patch('/api/notifications', {}, { headers: { Authorization: `Bearer ${accessToken}` } });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [accessToken]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Notifications</h1>
      <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No notifications yet.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div key={n._id} className={`flex items-start gap-3 p-4 border-b border-red-50 last:border-0 ${!n.isRead ? 'bg-red-50/60' : ''}`}>
              <Link href={`/profile/${n.sender?._id}`} className="flex-shrink-0">
                {n.sender?.avatar ? (
                  <img src={n.sender.avatar} alt={n.sender.username} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-bold">
                    {n.sender?.username?.[0]?.toUpperCase() || '?'}
                  </div>
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800">
                  <Link href={`/profile/${n.sender?._id}`} className="font-semibold hover:underline">{n.sender?.username}</Link>
                  {' '}{messages[n.type] || n.message}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{formatDistanceToNow(n.createdAt)}</p>
              </div>
              <div className="flex-shrink-0">{icons[n.type]}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
