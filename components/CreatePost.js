'use client';
import { useState, useRef } from 'react';
import { Image as ImageIcon, X, Video, Smile } from 'lucide-react';
import useAuthStore from '@/store/authStore';

export default function CreatePost({ onPost }) {
  const { user, accessToken } = useAuthStore();
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const textareaRef = useRef(null);

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files);
    selected.forEach((file) => {
      const url = URL.createObjectURL(file);
      setPreviews((prev) => [...prev, url]);
      setFiles((prev) => [...prev, file]);
    });
  };

  const removeFile = (i) => {
    URL.revokeObjectURL(previews[i]);
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
    setPreviews((prev) => prev.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && files.length === 0) return;
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('content', content);
      files.forEach((f) => formData.append('images', f));

      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to post.');
        setLoading(false);
        return;
      }
      // Inject current user into author if not populated
      if (!data.author?.username) {
        data.author = { _id: user.id, username: user.username, avatar: user.avatar, displayName: user.displayName };
      }
      setContent('');
      setFiles([]);
      setPreviews([]);
      onPost?.(data);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  if (!user) return null;

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-red-100 p-4">
      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}
      <div className="flex gap-3">
        {user.avatar ? (
          <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full object-cover flex-shrink-0 ring-2 ring-red-300" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-bold flex-shrink-0">
            {user.username?.[0]?.toUpperCase()}
          </div>
        )}
        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`What's on your mind, ${user.displayName || user.username}?`}
            rows={2}
            className="w-full resize-none text-sm text-gray-800 placeholder-gray-400 focus:outline-none leading-relaxed"
          />

          {previews.length > 0 && (
            <div className={`grid gap-1.5 mt-2 ${previews.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {previews.map((src, i) => (
                <div key={i} className="relative rounded-xl overflow-hidden">
                  <img src={src} alt="" className="w-full object-cover max-h-48" />
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="absolute top-1.5 right-1.5 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-red-50">
            <div className="flex items-center gap-1">
              <label className="cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors text-sm font-medium">
                <ImageIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Photo</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
              </label>
              <label className="cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors text-sm font-medium">
                <Video className="w-4 h-4" />
                <span className="hidden sm:inline">Video</span>
                <input type="file" accept="video/*" className="hidden" onChange={handleFiles} />
              </label>
              <button type="button" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors text-sm font-medium">
                <Smile className="w-4 h-4" />
                <span className="hidden sm:inline">Feeling</span>
              </button>
            </div>
            <button
              type="submit"
              disabled={loading || (!content.trim() && files.length === 0)}
              className="px-6 py-1.5 bg-gradient-to-r from-red-600 to-red-700 text-white text-sm font-semibold rounded-full hover:from-red-600 hover:to-red-700 disabled:opacity-40 transition-all shadow-sm"
            >
              {loading ? 'Posting...' : 'Post'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
