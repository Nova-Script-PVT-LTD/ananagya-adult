'use client';
import { useState, useEffect, useRef } from 'react';
import { Plus, X, ChevronLeft, ChevronRight, Trash2, Edit2, Check, Eye } from 'lucide-react';
import useAuthStore from '@/store/authStore';

const BG_COLORS = [
  'from-red-600 to-red-800',
  'from-red-500 to-red-700',
  'from-red-700 to-red-900',
  'from-orange-500 to-red-700',
  'from-red-600 to-orange-600',
  'from-purple-600 to-red-700',
  'from-red-800 to-red-600',
  'from-red-500 to-red-800',
];

export default function StoryBar() {
  const { user, accessToken } = useAuthStore();
  const [groups, setGroups] = useState([]); // [{ author, stories }]
  const [loading, setLoading] = useState(true);

  // Viewer state
  const [viewing, setViewing] = useState(null); // { groupIdx, storyIdx }
  const [viewProgress, setViewProgress] = useState(0);
  const progressRef = useRef(null);

  // Create story state
  const [creating, setCreating] = useState(false);
  const [createFile, setCreateFile] = useState(null);
  const [createPreview, setCreatePreview] = useState(null);
  const [createCaption, setCreateCaption] = useState('');
  const [createBg, setCreateBg] = useState(BG_COLORS[0]);
  const [createType, setCreateType] = useState('image'); // 'image' | 'text'
  const [createLoading, setCreateLoading] = useState(false);

  // Edit state
  const [editing, setEditing] = useState(null); // storyId
  const [editCaption, setEditCaption] = useState('');

  const fetchStories = async () => {
    if (!accessToken) return;
    try {
      const res = await fetch('/api/stories', { headers: { Authorization: `Bearer ${accessToken}` } });
      const data = await res.json();
      if (Array.isArray(data)) setGroups(data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchStories(); }, [accessToken]);

  // Auto-advance story every 5s
  useEffect(() => {
    if (viewing === null) { setViewProgress(0); return; }
    setViewProgress(0);
    clearInterval(progressRef.current);

    // Mark as viewed
    const group = groups[viewing.groupIdx];
    const story = group?.stories[viewing.storyIdx];
    if (story && !story.seen) {
      fetch(`/api/stories/${story._id}/view`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      }).catch(() => {});
    }

    let elapsed = 0;
    progressRef.current = setInterval(() => {
      elapsed += 100;
      setViewProgress((elapsed / 5000) * 100);
      if (elapsed >= 5000) {
        clearInterval(progressRef.current);
        advanceStory(1);
      }
    }, 100);

    return () => clearInterval(progressRef.current);
  }, [viewing]);

  const advanceStory = (dir) => {
    if (viewing === null) return;
    const group = groups[viewing.groupIdx];
    const nextStoryIdx = viewing.storyIdx + dir;

    if (nextStoryIdx >= 0 && nextStoryIdx < group.stories.length) {
      setViewing({ ...viewing, storyIdx: nextStoryIdx });
    } else {
      const nextGroupIdx = viewing.groupIdx + dir;
      if (nextGroupIdx >= 0 && nextGroupIdx < groups.length) {
        setViewing({ groupIdx: nextGroupIdx, storyIdx: dir > 0 ? 0 : groups[nextGroupIdx].stories.length - 1 });
      } else {
        setViewing(null);
      }
    }
  };

  const openGroup = (groupIdx) => {
    setViewing({ groupIdx, storyIdx: 0 });
  };

  const handleCreateFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCreateFile(file);
    setCreatePreview(URL.createObjectURL(file));
    setCreateType('image');
  };

  const handleCreate = async () => {
    if (createType === 'image' && !createFile) return;
    if (createType === 'text' && !createCaption.trim()) return;
    setCreateLoading(true);
    try {
      const fd = new FormData();
      fd.append('caption', createCaption);
      fd.append('bgColor', createBg);
      fd.append('type', createType);
      if (createFile) fd.append('media', createFile);

      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: fd,
      });
      if (res.ok) {
        await fetchStories();
        setCreating(false);
        setCreateFile(null);
        setCreatePreview(null);
        setCreateCaption('');
        setCreateBg(BG_COLORS[0]);
        setCreateType('image');
      }
    } catch {}
    setCreateLoading(false);
  };

  const handleDelete = async (storyId) => {
    try {
      await fetch(`/api/stories/${storyId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setViewing(null);
      await fetchStories();
    } catch {}
  };

  const handleEdit = async (storyId) => {
    try {
      await fetch(`/api/stories/${storyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ caption: editCaption }),
      });
      setEditing(null);
      await fetchStories();
    } catch {}
  };

  const currentGroup = viewing !== null ? groups[viewing.groupIdx] : null;
  const currentStory = currentGroup?.stories[viewing?.storyIdx];
  const isMyStory = currentGroup?.author?._id === user?.id || currentGroup?.author?.username === user?.username;

  return (
    <>
      {/* Story viewer overlay */}
      {viewing !== null && currentStory && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center" onClick={() => setViewing(null)}>
          <div className="relative w-full max-w-sm h-[85vh] rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>

            {/* Progress bars */}
            <div className="absolute top-3 left-3 right-3 z-20 flex gap-1">
              {currentGroup.stories.map((_, i) => (
                <div key={i} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full transition-none"
                    style={{ width: i < viewing.storyIdx ? '100%' : i === viewing.storyIdx ? `${viewProgress}%` : '0%' }}
                  />
                </div>
              ))}
            </div>

            {/* Author info */}
            <div className="absolute top-7 left-3 right-3 z-20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {currentGroup.author?.avatar ? (
                  <img src={currentGroup.author.avatar} alt="" className="w-8 h-8 rounded-full object-cover border-2 border-white" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold border-2 border-white">
                    {currentGroup.author?.username?.[0]?.toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-white text-xs font-semibold">{currentGroup.author?.displayName || currentGroup.author?.username}</p>
                  <p className="text-white/60 text-xs">{new Date(currentStory.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isMyStory && (
                  <>
                    <span className="flex items-center gap-1 text-white/70 text-xs">
                      <Eye className="w-3.5 h-3.5" />{currentStory.viewers?.length || 0}
                    </span>
                    {editing === currentStory._id ? (
                      <button onClick={() => handleEdit(currentStory._id)} className="text-white">
                        <Check className="w-5 h-5" />
                      </button>
                    ) : (
                      <button onClick={() => { setEditing(currentStory._id); setEditCaption(currentStory.caption || ''); }} className="text-white/80 hover:text-white">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => handleDelete(currentStory._id)} className="text-white/80 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button onClick={() => setViewing(null)} className="text-white/80 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Story content */}
            {currentStory.media?.url ? (
              <img src={currentStory.media.url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br ${currentStory.bgColor || 'from-red-600 to-red-700'} flex items-center justify-center p-8`}>
                <p className="text-white text-2xl font-bold text-center leading-relaxed">{currentStory.caption}</p>
              </div>
            )}

            {/* Caption overlay (for image stories) */}
            {currentStory.media?.url && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                {editing === currentStory._id ? (
                  <input
                    value={editCaption}
                    onChange={(e) => setEditCaption(e.target.value)}
                    className="w-full bg-white/20 text-white placeholder-white/60 rounded-lg px-3 py-2 text-sm focus:outline-none border border-white/30"
                    placeholder="Edit caption..."
                    autoFocus
                  />
                ) : (
                  currentStory.caption && <p className="text-white text-sm font-medium">{currentStory.caption}</p>
                )}
              </div>
            )}

            {/* Tap zones */}
            <button className="absolute left-0 top-0 w-1/3 h-full z-10" onClick={() => advanceStory(-1)} />
            <button className="absolute right-0 top-0 w-1/3 h-full z-10" onClick={() => advanceStory(1)} />

            {/* Nav arrows */}
            {viewing.groupIdx > 0 || viewing.storyIdx > 0 ? (
              <button onClick={() => advanceStory(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-black/30 rounded-full flex items-center justify-center text-white hover:bg-black/50">
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : null}
            {(viewing.groupIdx < groups.length - 1 || viewing.storyIdx < currentGroup.stories.length - 1) ? (
              <button onClick={() => advanceStory(1)} className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-black/30 rounded-full flex items-center justify-center text-white hover:bg-black/50">
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : null}
          </div>
        </div>
      )}

      {/* Create story modal */}
      {creating && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setCreating(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-red-50 bg-gradient-to-r from-red-600 to-red-700">
              <h3 className="font-bold text-white">Create Story</h3>
              <button onClick={() => setCreating(false)} className="text-white/80 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-5 space-y-4">
              {/* Type toggle */}
              <div className="flex gap-1 bg-gray-100 rounded-full p-0.5">
                {['image', 'text'].map((t) => (
                  <button key={t} onClick={() => setCreateType(t)}
                    className={`flex-1 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${createType === t ? 'bg-white text-red-700 shadow-sm' : 'text-gray-500'}`}>
                    {t} Story
                  </button>
                ))}
              </div>

              {/* Preview */}
              {createType === 'image' ? (
                <div className="relative">
                  {createPreview ? (
                    <div className="relative rounded-xl overflow-hidden h-48">
                      <img src={createPreview} alt="" className="w-full h-full object-cover" />
                      <button onClick={() => { setCreateFile(null); setCreatePreview(null); }}
                        className="absolute top-2 right-2 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-red-200 rounded-xl bg-red-50 cursor-pointer hover:bg-red-100 transition-colors">
                      <Plus className="w-8 h-8 text-red-400 mb-2" />
                      <span className="text-sm text-red-400 font-medium">Tap to add photo</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleCreateFile} />
                    </label>
                  )}
                </div>
              ) : (
                <div className={`h-48 rounded-xl bg-gradient-to-br ${createBg} flex items-center justify-center p-4`}>
                  <p className="text-white text-lg font-bold text-center">{createCaption || 'Your text here...'}</p>
                </div>
              )}

              {/* Caption */}
              <input
                value={createCaption}
                onChange={(e) => setCreateCaption(e.target.value)}
                placeholder={createType === 'text' ? 'Write your story text...' : 'Add a caption (optional)'}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-300"
              />

              {/* Background color picker (for text stories) */}
              {createType === 'text' && (
                <div>
                  <p className="text-xs text-gray-500 mb-2 font-medium">Background</p>
                  <div className="flex gap-2 flex-wrap">
                    {BG_COLORS.map((bg) => (
                      <button key={bg} onClick={() => setCreateBg(bg)}
                        className={`w-8 h-8 rounded-full bg-gradient-to-br ${bg} border-2 transition-all ${createBg === bg ? 'border-gray-800 scale-110' : 'border-transparent'}`} />
                    ))}
                  </div>
                </div>
              )}

              <button onClick={handleCreate} disabled={createLoading || (createType === 'image' && !createFile) || (createType === 'text' && !createCaption.trim())}
                className="w-full py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold text-sm hover:from-red-600 hover:to-red-700 disabled:opacity-40 transition-all">
                {createLoading ? 'Sharing...' : 'Share Story'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Story bar */}
      <div className="bg-white rounded-xl shadow-sm border border-red-100 p-4">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-1">

          {/* Add story button */}
          {user && (
            <button onClick={() => setCreating(true)} className="flex flex-col items-center gap-1.5 flex-shrink-0 group">
              <div className="relative w-14 h-14">
                <div className="w-14 h-14 rounded-full border-2 border-dashed border-red-400 flex items-center justify-center bg-red-50 group-hover:bg-red-100 transition-colors overflow-hidden">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.username} className="w-full h-full object-cover opacity-70" />
                  ) : (
                    <Plus className="w-6 h-6 text-red-500" />
                  )}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center border-2 border-white shadow">
                  <Plus className="w-3 h-3 text-white" />
                </div>
              </div>
              <span className="text-xs text-gray-500 w-14 text-center truncate">Your story</span>
            </button>
          )}

          {/* Story groups */}
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div className="w-14 h-14 rounded-full bg-red-100 animate-pulse" />
                <div className="w-10 h-2 bg-red-50 rounded animate-pulse" />
              </div>
            ))
          ) : (
            groups.map((group, gi) => {
              const allSeen = group.stories.every((s) => s.seen);
              const isMe = group.author?._id === user?.id || group.author?.username === user?.username;
              return (
                <button key={group.author?._id} onClick={() => openGroup(gi)}
                  className="flex flex-col items-center gap-1.5 flex-shrink-0 group">
                  <div className={`w-14 h-14 rounded-full p-0.5 ${allSeen ? 'bg-gray-300' : 'bg-gradient-to-tr from-red-600 via-red-700 to-orange-400'}`}>
                    <div className="w-full h-full rounded-full border-2 border-white overflow-hidden">
                      {group.author?.avatar ? (
                        <img src={group.author.avatar} alt={group.author.username} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-bold text-lg">
                          {group.author?.username?.[0]?.toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-gray-600 w-14 text-center truncate">
                    {isMe ? 'Your story' : (group.author?.displayName || group.author?.username)}
                  </span>
                </button>
              );
            })
          )}

          {!loading && groups.length === 0 && (
            <p className="text-xs text-gray-400 self-center ml-2">No stories yet. Be the first!</p>
          )}
        </div>
      </div>
    </>
  );
}
