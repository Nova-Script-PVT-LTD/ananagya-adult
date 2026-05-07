'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import useAuthStore from '@/store/authStore';
import PostCard from '@/components/PostCard';
import EventCard from '@/components/EventCard';
import { MapPin, Calendar, MessageCircle, Heart, UserPlus, UserCheck, Settings, Grid3X3, FileText, CalendarDays, Crown, Star, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { getAge, formatDistanceToNow } from '@/lib/utils';

function StarRow({ value, sizeClass = 'w-4 h-4' }) {
  const n = Math.round(Number(value) || 0);
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${sizeClass} ${i <= n ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}`}
        />
      ))}
    </span>
  );
}

export default function ProfilePage() {
  const { id } = useParams();
  const { user: me, accessToken } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [events, setEvents] = useState([]);
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('posts');
  const [followLoading, setFollowLoading] = useState(false);
  const [reviewState, setReviewState] = useState({
    reviews: [],
    total: 0,
    averageRating: null,
    viewerReview: null,
    loading: true,
  });
  const [reviewForm, setReviewForm] = useState({ rating: 5, text: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    const fetchAll = async () => {
      const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
      try {
        const { data } = await axios.get(`/api/users/${id}`, { headers });
        setProfile(data);
        setFollowing(data.followers?.some((f) => (f._id || f).toString() === me?.id));
      } catch {}
      try {
        const { data } = await axios.get(`/api/posts?page=1&author=${id}`, { headers });
        if (Array.isArray(data)) setPosts(data);
      } catch {}
      try {
        const { data } = await axios.get(`/api/events?page=1&author=${id}`, { headers });
        if (Array.isArray(data)) setEvents(data);
      } catch {}
      setLoading(false);
    };
    fetchAll();
  }, [id, accessToken, me?.id]);

  useEffect(() => {
    if (!id) return;
    const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
    setReviewState((s) => ({ ...s, loading: true }));
    axios
      .get(`/api/users/${id}/reviews?limit=50`, { headers })
      .then(({ data }) => {
        setReviewState({
          reviews: data.reviews || [],
          total: data.total ?? 0,
          averageRating: data.averageRating ?? null,
          viewerReview: data.viewerReview ?? null,
          loading: false,
        });
        const vr = data.viewerReview;
        if (vr) {
          setReviewForm({ rating: vr.rating, text: vr.text || '' });
        } else {
          setReviewForm({ rating: 5, text: '' });
        }
      })
      .catch(() => {
        setReviewState({
          reviews: [],
          total: 0,
          averageRating: null,
          viewerReview: null,
          loading: false,
        });
      });
  }, [id, accessToken]);

  const refreshReviews = async () => {
    const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
    const { data } = await axios.get(`/api/users/${id}/reviews?limit=50`, { headers });
    setReviewState({
      reviews: data.reviews || [],
      total: data.total ?? 0,
      averageRating: data.averageRating ?? null,
      viewerReview: data.viewerReview ?? null,
      loading: false,
    });
    const vr = data.viewerReview;
    if (vr) setReviewForm({ rating: vr.rating, text: vr.text || '' });
    else setReviewForm({ rating: 5, text: '' });
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!accessToken || !me || me.id === id) return;
    setReviewSubmitting(true);
    setReviewError('');
    try {
      if (reviewState.viewerReview) {
        await axios.patch(
          `/api/users/${id}/reviews`,
          { rating: reviewForm.rating, text: reviewForm.text },
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
      } else {
        await axios.post(
          `/api/users/${id}/reviews`,
          { rating: reviewForm.rating, text: reviewForm.text },
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
      }
      await refreshReviews();
    } catch (err) {
      setReviewError(err.response?.data?.error || 'Could not save review.');
    }
    setReviewSubmitting(false);
  };

  const handleDeleteReview = async () => {
    if (!accessToken || !reviewState.viewerReview) return;
    setReviewSubmitting(true);
    setReviewError('');
    try {
      await axios.delete(`/api/users/${id}/reviews`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      await refreshReviews();
    } catch (err) {
      setReviewError(err.response?.data?.error || 'Could not delete review.');
    }
    setReviewSubmitting(false);
  };

  const handleFollow = async () => {
    if (!accessToken || followLoading) return;
    setFollowLoading(true);
    try {
      const { data } = await axios.post(`/api/users/${id}/follow`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setFollowing(data.following);
      setProfile((prev) => ({
        ...prev,
        followers: data.following
          ? [...(prev.followers || []), { _id: me.id }]
          : (prev.followers || []).filter((f) => (f._id || f).toString() !== me.id),
      }));
    } catch {}
    setFollowLoading(false);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 animate-pulse">
        <div className="h-56 bg-red-100 rounded-2xl mb-4" />
        <div className="bg-white rounded-2xl p-6 border border-red-100">
          <div className="flex gap-4">
            <div className="w-28 h-28 rounded-full bg-red-100 -mt-16 border-4 border-white" />
            <div className="flex-1 pt-2 space-y-2">
              <div className="h-5 bg-red-100 rounded w-1/3" />
              <div className="h-3 bg-red-50 rounded w-1/4" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-400">
        <Heart className="w-12 h-12 mx-auto mb-3 opacity-20" />
        <p>User not found.</p>
      </div>
    );
  }

  const isMe = me?.id === id;
  const interests = profile.interests || [];
  const reviewsToList = isMe || !me
    ? reviewState.reviews
    : reviewState.reviews.filter(
        (r) => (r.reviewer?._id || r.reviewer)?.toString() !== me.id
      );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">

      {/* Cover */}
      <div className="relative h-56 rounded-2xl overflow-hidden bg-gradient-to-r from-red-600 via-red-700 to-red-700 shadow-md">
        {profile.coverPhoto && <img src={profile.coverPhoto} alt="" className="w-full h-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-2xl shadow-sm border border-red-100 px-6 pb-6 mb-4 -mt-6 relative">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          {/* Avatar */}
          <div className="relative -mt-14 w-fit">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.username} className="w-28 h-28 rounded-full border-4 border-white object-cover shadow-lg" />
            ) : (
              <div className="w-28 h-28 rounded-full border-4 border-white bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                {profile.username?.[0]?.toUpperCase()}
              </div>
            )}
            <span className={`absolute bottom-2 right-2 w-4 h-4 rounded-full border-2 border-white ${profile.isOnline ? 'bg-green-400' : 'bg-gray-300'}`} />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pb-1">
            {isMe ? (
              <Link href="/settings" className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold border border-red-200 text-red-700 hover:bg-red-50 transition-colors">
                <Settings className="w-4 h-4" />
                Edit Profile
              </Link>
            ) : me && (
              <>
                <button onClick={handleFollow} disabled={followLoading}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                    following ? 'border border-gray-300 text-gray-600 hover:bg-gray-50' : 'bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-600 hover:to-red-700 shadow-sm'
                  }`}>
                  {following ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                  {following ? 'Following' : 'Follow'}
                </button>
                <Link href={`/chat?user=${id}`}
                  className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold border border-red-300 text-red-700 hover:bg-red-50 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  Message
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="mt-3">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900">{profile.displayName || profile.username}</h1>
            {profile.isPremium && (
              <span className="flex items-center gap-1 bg-amber-100 text-amber-600 text-xs font-bold px-2 py-0.5 rounded-full">
                <Crown className="w-3 h-3" /> Premium
              </span>
            )}
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${profile.isOnline ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
              {profile.isOnline ? '● Online' : '○ Offline'}
            </span>
          </div>
          <p className="text-gray-400 text-sm mt-0.5">@{profile.username}</p>
          {profile.profileHeadline && (
            <p className="text-gray-800 text-sm mt-2 font-medium leading-snug max-w-xl">{profile.profileHeadline}</p>
          )}

          <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
            {profile.dateOfBirth && (
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-red-400" />
                {getAge(profile.dateOfBirth)} years old
              </span>
            )}
            {(profile.location?.city || profile.location?.country) && (
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-red-400" />
                {[profile.location.city, profile.location.country].filter(Boolean).join(', ')}
              </span>
            )}
            {profile.lookingFor && (
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4 text-red-400" />
                Looking for {profile.lookingFor}
              </span>
            )}
          </div>

          {profile.bio && <p className="mt-3 text-gray-700 text-sm leading-relaxed max-w-xl">{profile.bio}</p>}

          {/* Extended Profile Details */}
          {(profile.sexuality || profile.genderExpression || profile.ethnicity || profile.personalityType ||
            profile.relationshipStatus || profile.job || profile.starSign || profile.nationality ||
            profile.pronouns || profile.smoking || profile.drinking || profile.drugs || profile.diet ||
            profile.exercise || profile.meetAt || profile.safeSex || profile.bodyType || profile.height ||
            profile.tattoos || profile.piercings || profile.eyeColor || profile.hairColor || profile.bodyHair) && (
            <div className="mt-4 pt-4 border-t border-red-50">
              <h3 className="text-sm font-bold text-gray-900 mb-3">Profile Details</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-sm">
                {profile.sexuality && (
                  <div>
                    <span className="text-gray-500">Sexuality:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.sexuality}</span>
                  </div>
                )}
                {profile.genderExpression && (
                  <div>
                    <span className="text-gray-500">Gender Expression:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.genderExpression}</span>
                  </div>
                )}
                {profile.ethnicity && (
                  <div>
                    <span className="text-gray-500">Ethnicity:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.ethnicity}</span>
                  </div>
                )}
                {profile.personalityType && (
                  <div>
                    <span className="text-gray-500">Personality:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.personalityType}</span>
                  </div>
                )}
                {profile.relationshipStatus && (
                  <div>
                    <span className="text-gray-500">Status:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.relationshipStatus}</span>
                  </div>
                )}
                {profile.job && (
                  <div>
                    <span className="text-gray-500">Job:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.job}</span>
                  </div>
                )}
                {profile.starSign && (
                  <div>
                    <span className="text-gray-500">Star Sign:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.starSign}</span>
                  </div>
                )}
                {profile.nationality && (
                  <div>
                    <span className="text-gray-500">Nationality:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.nationality}</span>
                  </div>
                )}
                {profile.pronouns && (
                  <div>
                    <span className="text-gray-500">Pronouns:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.pronouns}</span>
                  </div>
                )}
                {profile.smoking && (
                  <div>
                    <span className="text-gray-500">Smoking:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.smoking}</span>
                  </div>
                )}
                {profile.drinking && (
                  <div>
                    <span className="text-gray-500">Drinking:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.drinking}</span>
                  </div>
                )}
                {profile.drugs && (
                  <div>
                    <span className="text-gray-500">Drugs:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.drugs}</span>
                  </div>
                )}
                {profile.diet && (
                  <div>
                    <span className="text-gray-500">Diet:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.diet}</span>
                  </div>
                )}
                {profile.exercise && (
                  <div>
                    <span className="text-gray-500">Exercise:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.exercise}</span>
                  </div>
                )}
                {profile.meetAt && (
                  <div>
                    <span className="text-gray-500">Meet At:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.meetAt}</span>
                  </div>
                )}
                {profile.safeSex && (
                  <div>
                    <span className="text-gray-500">Safe Sex:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.safeSex}</span>
                  </div>
                )}
                {profile.bodyType && (
                  <div>
                    <span className="text-gray-500">Body Type:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.bodyType}</span>
                  </div>
                )}
                {profile.height && (
                  <div>
                    <span className="text-gray-500">Height:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.height}</span>
                  </div>
                )}
                {profile.tattoos && (
                  <div>
                    <span className="text-gray-500">Tattoos:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.tattoos}</span>
                  </div>
                )}
                {profile.piercings && (
                  <div>
                    <span className="text-gray-500">Piercings:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.piercings}</span>
                  </div>
                )}
                {profile.eyeColor && (
                  <div>
                    <span className="text-gray-500">Eye Color:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.eyeColor}</span>
                  </div>
                )}
                {profile.hairColor && (
                  <div>
                    <span className="text-gray-500">Hair Color:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.hairColor}</span>
                  </div>
                )}
                {profile.bodyHair && (
                  <div>
                    <span className="text-gray-500">Body Hair:</span>
                    <span className="ml-1 text-gray-900 font-medium">{profile.bodyHair}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {interests.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {interests.map((interest) => (
                <span key={interest} className="px-3 py-1 bg-red-50 text-red-700 text-xs font-medium rounded-full border border-red-100">
                  {interest}
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-6 mt-4 pt-4 border-t border-red-50">
            <div className="text-center">
              <p className="font-bold text-gray-900 text-lg">{profile.followers?.length || 0}</p>
              <p className="text-xs text-gray-400">Followers</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-gray-900 text-lg">{profile.following?.length || 0}</p>
              <p className="text-xs text-gray-400">Following</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-gray-900 text-lg">{posts.length}</p>
              <p className="text-xs text-gray-400">Posts</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-gray-900 text-lg">{events.length}</p>
              <p className="text-xs text-gray-400">Events</p>
            </div>
            <div className="text-center min-w-[4.5rem]">
              <p className="font-bold text-gray-900 text-lg flex items-center justify-center gap-1">
                {reviewState.loading ? '…' : reviewState.total}
                {!reviewState.loading && reviewState.averageRating != null && (
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                )}
              </p>
              <p className="text-xs text-gray-400">
                Reviews
                {!reviewState.loading && reviewState.averageRating != null && (
                  <span className="text-amber-600 font-medium"> {reviewState.averageRating}</span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl border border-red-100 p-1 mb-4 shadow-sm">
        {[
          { key: 'posts', icon: FileText, label: 'Posts' },
          { key: 'events', icon: CalendarDays, label: 'Events' },
          { key: 'photos', icon: Grid3X3, label: 'Photos' },
          { key: 'reviews', icon: Star, label: 'Reviews' },
        ].map(({ key, icon: Icon, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === key ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm' : 'text-gray-500 hover:text-red-500'
            }`}>
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'posts' && (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-red-100 p-12 text-center text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No posts yet</p>
            </div>
          ) : posts.map((post) => <PostCard key={post._id} post={post} />)}
        </div>
      )}

      {tab === 'events' && (
        <div className="space-y-4">
          {events.length === 0 ? (
            <div className="bg-white rounded-2xl border border-red-100 p-12 text-center text-gray-400">
              <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No events yet</p>
            </div>
          ) : events.map((event) => <EventCard key={event._id} event={event} />)}
        </div>
      )}

      {tab === 'photos' && (
        <div className="bg-white rounded-2xl border border-red-100 p-4">
          {profile.photos?.filter((p) => !p.isPrivate || isMe).length > 0 ? (
            <div className="grid grid-cols-3 gap-1.5">
              {profile.photos.filter((p) => !p.isPrivate || isMe).map((photo, i) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden">
                  <img src={photo.url} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-200" />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-gray-400">
              <Grid3X3 className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No photos yet</p>
            </div>
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-4">
          {!isMe && me && (
            <div className="bg-white rounded-2xl border border-red-100 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                {reviewState.viewerReview ? 'Your review' : 'Write a review'}
              </h3>
              <form onSubmit={handleSubmitReview} className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">Rating</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                        className="p-0.5 rounded focus:outline-none focus:ring-2 focus:ring-red-300"
                        aria-label={`${n} stars`}
                      >
                        <Star
                          className={`w-8 h-8 ${
                            n <= reviewForm.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-gray-100 text-gray-200'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={reviewForm.text}
                  onChange={(e) => setReviewForm((f) => ({ ...f, text: e.target.value }))}
                  placeholder="Share your experience (optional)"
                  rows={3}
                  maxLength={2000}
                  className="w-full rounded-xl border border-red-100 px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-red-300 focus:ring-2 focus:ring-red-100 outline-none resize-y"
                />
                {reviewError && <p className="text-sm text-red-600">{reviewError}</p>}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-5 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-red-600 to-red-700 text-white disabled:opacity-60"
                  >
                    {reviewState.viewerReview ? 'Update review' : 'Post review'}
                  </button>
                  {reviewState.viewerReview && (
                    <button
                      type="button"
                      disabled={reviewSubmitting}
                      onClick={handleDeleteReview}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-60"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          {reviewState.loading ? (
            <div className="bg-white rounded-2xl border border-red-100 p-12 text-center text-gray-400">Loading reviews…</div>
          ) : reviewsToList.length === 0 ? (
            <div className="bg-white rounded-2xl border border-red-100 p-12 text-center text-gray-400">
              <Star className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No public reviews yet</p>
              {!isMe && me && (
                <p className="text-sm mt-1 text-gray-500">Be the first to leave feedback.</p>
              )}
            </div>
          ) : (
            <ul className="space-y-3">
              {reviewsToList.map((rev) => {
                const reviewer = rev.reviewer;
                const rid = reviewer?._id || reviewer;
                const name = reviewer?.displayName || reviewer?.username || 'User';
                return (
                  <li
                    key={rev._id}
                    className="bg-white rounded-2xl border border-red-100 p-4 shadow-sm"
                  >
                    <div className="flex gap-3">
                      <Link href={`/profile/${rid}`} className="flex-shrink-0">
                        {reviewer?.avatar ? (
                          <img src={reviewer.avatar} alt="" className="w-11 h-11 rounded-full object-cover border border-red-50" />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-bold text-sm">
                            {reviewer?.username?.[0]?.toUpperCase() || '?'}
                          </div>
                        )}
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 justify-between gap-y-1">
                          <Link href={`/profile/${rid}`} className="font-semibold text-gray-900 text-sm hover:underline">
                            {name}
                          </Link>
                          <span className="text-xs text-gray-400">{formatDistanceToNow(rev.createdAt)}</span>
                        </div>
                        <div className="mt-1">
                          <StarRow value={rev.rating} />
                        </div>
                        {rev.text ? (
                          <p className="mt-2 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">{rev.text}</p>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
