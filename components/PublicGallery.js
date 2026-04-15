'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Images, X } from 'lucide-react';
import useAuthStore from '@/store/authStore';

export default function PublicGallery() {
  const { user } = useAuthStore();
  const country = user?.location?.country?.trim();

  const [photos, setPhotos] = useState([]);
  const [lightbox, setLightbox] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = new URLSearchParams({ limit: '18' });
    if (country) q.set('country', country);
    fetch(`/api/gallery?${q}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) setPhotos(d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [country]);

  return (
    <>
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

      <div className="bg-white rounded-xl shadow-sm border border-red-100 p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Images className="w-4 h-4 text-red-400 flex-shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-gray-700">Member Gallery</h3>
              {country && (
                <p className="text-[10px] text-gray-400 truncate" title={country}>
                  {country}
                </p>
              )}
            </div>
          </div>
          <Link
            href="/gallery"
            className="text-xs font-semibold text-red-600 hover:text-red-700 whitespace-nowrap flex-shrink-0"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-1">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="aspect-square rounded-lg bg-red-50 animate-pulse" />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">No photos in your region yet. Open the full gallery to browse.</p>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {photos.map((photo) => (
              <button
                key={photo._id}
                type="button"
                onClick={() => setLightbox(photo)}
                className="aspect-square rounded-lg overflow-hidden group relative"
              >
                <img
                  src={photo.url}
                  alt=""
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-end p-1 opacity-0 group-hover:opacity-100">
                  {photo.owner?.avatar ? (
                    <img src={photo.owner.avatar} alt="" className="w-5 h-5 rounded-full object-cover border border-white" />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold border border-white">
                      {photo.owner?.username?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
