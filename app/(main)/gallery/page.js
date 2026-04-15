'use client';

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Link from 'next/link';
import useAuthStore from '@/store/authStore';
import { ArrowLeft, Images, X } from 'lucide-react';

export default function GalleryPage() {
  const { user } = useAuthStore();
  const country = user?.location?.country?.trim();

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);

  const limit = 24;

  const load = useCallback(
    async (p) => {
      setLoading(true);
      try {
        const params = { page: p, limit };
        if (country) params.country = country;
        const { data } = await axios.get('/api/gallery', { params });
        if (data?.items && Array.isArray(data.items)) {
          if (p === 1) setItems(data.items);
          else setItems((prev) => [...prev, ...data.items]);
          setTotal(data.total ?? 0);
          setHasMore(Boolean(data.hasMore));
        } else {
          setItems([]);
          setTotal(0);
          setHasMore(false);
        }
      } catch {
        setItems([]);
      }
      setLoading(false);
    },
    [country, limit]
  );

  useEffect(() => {
    setPage(1);
    load(1);
  }, [load]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    load(next);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/"
          className="p-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-2">
          <Images className="w-6 h-6 text-red-400" />
          <div>
            <h1 className="text-xl font-bold text-gray-800">Member gallery</h1>
            {country ? (
              <p className="text-sm text-gray-500">Posts from {country}</p>
            ) : (
              <p className="text-sm text-gray-500">All regions — set location in settings to filter by country</p>
            )}
          </div>
        </div>
        <span className="ml-auto text-sm text-gray-400">{total} photos</span>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 text-white/70 hover:text-white"
            onClick={() => setLightbox(null)}
          >
            <X className="w-7 h-7" />
          </button>
          <img
            src={lightbox.url}
            alt=""
            className="max-w-full max-h-[80vh] rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          {lightbox.owner && (
            <Link
              href={`/profile/${lightbox.owner._id}`}
              onClick={(e) => e.stopPropagation()}
              className="mt-3 flex items-center gap-2 text-white/80 hover:text-white text-sm font-medium"
            >
              {lightbox.owner.avatar ? (
                <img src={lightbox.owner.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold">
                  {lightbox.owner.username?.[0]?.toUpperCase()}
                </div>
              )}
              {lightbox.owner.displayName || lightbox.owner.username}
            </Link>
          )}
        </div>
      )}

      {loading && items.length === 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="aspect-square rounded-xl bg-red-100/80 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-red-100 p-12 text-center text-gray-500">
          No public photos in this region yet.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {items.map((photo) => (
              <button
                key={photo._id}
                type="button"
                onClick={() => setLightbox(photo)}
                className="aspect-square rounded-xl overflow-hidden group relative border border-red-100"
              >
                <img
                  src={photo.url}
                  alt=""
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </button>
            ))}
          </div>
          {hasMore && (
            <button
              type="button"
              onClick={loadMore}
              disabled={loading}
              className="mt-6 w-full py-3 text-red-600 text-sm font-medium bg-white hover:bg-red-50 rounded-xl border border-red-100 disabled:opacity-50"
            >
              {loading ? 'Loading…' : 'Load more'}
            </button>
          )}
        </>
      )}
    </div>
  );
}
