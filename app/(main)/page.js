'use client';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import useAuthStore from '@/store/authStore';
import PostCard from '@/components/PostCard';
import CreatePost from '@/components/CreatePost';
import CreateEvent from '@/components/CreateEvent';
import EventCard from '@/components/EventCard';
import StoryBar from '@/components/StoryBar';
import ProfileCard from '@/components/ProfileCard';
import OnlineUsers from '@/components/OnlineUsers';
import SuggestedUsers from '@/components/SuggestedUsers';
import PublicGallery from '@/components/PublicGallery';
import { Heart, Crown, FileText, CalendarDays } from 'lucide-react';
import Link from 'next/link';

/* ─── Landing page for guests ─── */
function LandingPage() {
  const sliderItems = [
    {
      img: 'https://thumbs.dreamstime.com/b/man-two-women-lying-bed-top-view-promiscuous-sex-concept-213567935.jpg',
      title: 'Create your profile',
      text: 'Sign up, create your profile and let your new community know about you. Choose your interests and discover your next connections.',
      cta: 'Join now',
    },
    {
      img: 'https://t4.ftcdn.net/jpg/07/10/44/71/240_F_710447143_o2q4oTEKu0kqUXCG1HEGBRYeXN3gqjtf.jpg',
      title: 'Explore network',
      text: 'Get acquainted with members near you as you share interests. Connect through photos, videos, private messaging, blogs, and more.',
      cta: 'Sign up',
    },
  ];
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % sliderItems.length);
    }, 5000);
    return () => clearInterval(t);
  }, [sliderItems.length]);

  return (
    <div className="bg-black text-white overflow-x-hidden">
      <section
        className="min-h-[80vh] flex items-center bg-cover bg-center bg-no-repeat relative"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(0,0,0,0.65), rgba(80,0,0,0.35)), url('/branding/hero-main.png')",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 py-16 w-full">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6">
              Anangaya <span className="text-red-500">The Art of Desire</span>
            </h1>
            <p className="text-lg text-gray-200 mb-8 leading-relaxed">
              Step into a world where boundaries fade and connections come alive.
              <br />
              Meet open-minded couples and individuals who value trust, discretion, and unforgettable experiences.
              <br />
              Your journey beyond ordinary starts here.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/register" className="px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 font-semibold">
                Join Now
              </Link>
              <Link href="/login" className="px-6 py-3 rounded-full border border-red-500 hover:bg-red-950/40 font-semibold">
                Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        className="min-h-[70vh] flex items-center bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(0,0,0,0.65), rgba(80,0,0,0.35)), url('https://cdna.hubpeople.com/front2023/images/ezgif.com-gif-maker-7.webp')",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 w-full text-center">
          <p className="text-2xl md:text-3xl italic text-red-200 mb-4">Premium Connections Platform</p>
          <p className="max-w-3xl mx-auto text-gray-100 text-lg leading-relaxed">
            Immerse yourself in the world of premium adult connections at Anangaya. Whether you are
            looking for one-night adventures or longer-term benefits, you will find satisfaction in
            our thriving community.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link href="/register" className="px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 font-semibold uppercase text-sm">
              Join Today
            </Link>
            <Link href="/discover" className="px-6 py-3 rounded-full border border-red-500 hover:bg-red-950/40 font-semibold uppercase text-sm">
              Explore Now
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-[#f8f8f8] text-gray-900">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
          <article className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <img
              src="https://dfjx2uxqg3cgi.cloudfront.net/img/photo/291723/291723_00_2x.jpg?20240606033055"
              alt="Bring your desires to life"
              className="w-full h-72 object-cover"
            />
            <div className="p-7">
              <h2 className="text-3xl font-bold lowercase mb-4">bring your desires to life</h2>
              <p className="text-gray-700 leading-relaxed">
                Immerse yourself in the world of premium adult connections at <em>Anangaya</em>. Whether
                you are looking for one-night adventures or longer-term benefits, you will find satisfaction
                in our thriving community.
              </p>
              <Link href="/register" className="inline-block mt-6 px-6 py-2.5 rounded-full bg-red-600 text-white hover:bg-red-700 font-semibold lowercase">
                join today
              </Link>
            </div>
          </article>
          <article className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <img
              src="https://thumbs.dreamstime.com/b/swinger-relations-relax-wake-up-swinger-relations-relax-wake-up-men-women-long-hair-lover-family-trust-polygamy-betrayal-117261510.jpg"
              alt="Hot pleasure at your fingertips"
              className="w-full h-72 object-cover"
            />
            <div className="p-7">
              <h2 className="text-3xl font-bold lowercase mb-4">hot pleasure at your fingertips</h2>
              <p className="text-gray-700 leading-relaxed">
                Turn up the heat in your encounters. Discover members, events, private messaging, and
                local experiences built for people who want more from dating.
              </p>
              <Link href="/register" className="inline-block mt-6 px-6 py-2.5 rounded-full bg-red-600 text-white hover:bg-red-700 font-semibold lowercase">
                join today
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section className="py-20 px-4 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-6">Celebrating Years of Passionate Connections</h2>
          <p className="text-lg text-gray-200 leading-relaxed">
            We keep bringing like-minded adults together and growing stronger. Become a member today and
            unleash your desires with individuals near you, wherever you are.
          </p>
          <Link href="/register" className="inline-block mt-8 px-8 py-3 rounded-full bg-red-600 hover:bg-red-700 font-semibold uppercase text-sm">
            Join the Community
          </Link>
        </div>
      </section>

      <section className="py-16 px-4 bg-[#0f0f1a]">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 grid lg:grid-cols-2 gap-8 items-center">
            <div className="rounded-xl overflow-hidden">
              <img src={sliderItems[slideIndex].img} alt={sliderItems[slideIndex].title} className="w-full h-80 object-cover" />
            </div>
            <div>
              <h3 className="text-4xl font-bold capitalize mb-4">{sliderItems[slideIndex].title}</h3>
              <p className="text-gray-200 text-lg leading-relaxed mb-6">{sliderItems[slideIndex].text}</p>
              <Link href="/register" className="inline-block px-7 py-3 rounded-full bg-red-600 hover:bg-red-700 font-semibold lowercase">
                {sliderItems[slideIndex].cta}
              </Link>
            </div>
          </div>
          <div className="flex justify-center gap-3 mt-6">
            {sliderItems.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlideIndex(idx)}
                className={`w-3 h-3 rounded-full ${slideIndex === idx ? 'bg-red-500' : 'bg-white/30'}`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-[#f8f9fa] text-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h3 className="text-4xl font-black uppercase">Latest From Our Magazine</h3>
            <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
              Explore expert insights and dating advice from our in-house relationship specialists.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                img: 'https://cdna.hubpeople.com/front2023/images/ezgif.com-gif-maker-7.webp',
                title: 'Your guide to meaningful connections',
              },
              {
                img: 'https://cdna.hubpeople.com/front2023/images/ezgif.com-gif-maker-8.webp',
                title: 'Building confidence in modern dating',
              },
              {
                img: 'https://cdna.hubpeople.com/front2023/images/ezgif.com-gif-maker-9.webp',
                title: 'Crafting the perfect profile',
              },
            ].map((item) => (
              <article key={item.title} className="bg-white rounded-xl overflow-hidden shadow-lg">
                <img src={item.img} alt={item.title} className="w-full h-56 object-cover" />
                <div className="p-6">
                  <h4 className="text-xl font-bold mb-3">{item.title}</h4>
                  <p className="text-gray-600 text-sm mb-4">
                    Discover practical and modern tips that help you connect better with people in your area.
                  </p>
                  <Link href="/register" className="inline-block px-4 py-2 rounded-full bg-red-600 text-white hover:bg-red-700 text-sm font-semibold">
                    Read Article
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-white text-gray-900">
        <div className="max-w-5xl mx-auto text-center">
          <h3 className="text-4xl font-black mb-4">What Our Members Say</h3>
          <p className="text-gray-600 mb-10">Curious what the Anangaya experience is really like? Hear it directly from members.</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              'Amazing Connections',
              "I Can't Stop Smiling",
              'No Other Site Compares',
            ].map((title) => (
              <div key={title} className="bg-[#fff8f0] rounded-xl p-6 border-l-4 border-red-600 text-left">
                <h4 className="text-xl text-red-700 font-bold mb-3">{title}</h4>
                <p className="text-gray-700">
                  Genuine members, private communication, and a respectful environment for adults to discover better
                  local connections.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gradient-to-r from-red-600 to-[#8B0000] text-center">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-4xl font-black mb-4">Ready to Start Your Journey?</h3>
          <p className="text-white/90 text-lg mb-7">
            Join Anangaya today and discover a world of possibilities. Your perfect match is just a click away.
          </p>
          <Link href="/register" className="inline-block px-8 py-3 rounded-full bg-white text-red-700 hover:bg-gray-100 font-bold uppercase">
            Get Started Now
          </Link>
        </div>
      </section>

      <footer className="bg-black border-t border-red-900/30 px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center mb-8">
            <img src="/branding/anangaya-logo.png" alt="Anangaya logo" className="h-14 w-auto object-contain" />
          </div>
          <div className="grid md:grid-cols-3 gap-6 text-center md:text-left">
            <div>
              <h4 className="text-red-400 font-semibold mb-3">Navigation</h4>
              <div className="space-y-2 text-sm text-gray-300">
                <Link href="/" className="block hover:text-red-300">Home</Link>
                <Link href="/discover" className="block hover:text-red-300">Discover</Link>
                <Link href="/premium" className="block hover:text-red-300">Features</Link>
              </div>
            </div>
            <div>
              <h4 className="text-red-400 font-semibold mb-3">Support</h4>
              <div className="space-y-2 text-sm text-gray-300">
                <Link href="/settings" className="block hover:text-red-300">Contact Support</Link>
                <Link href="/register" className="block hover:text-red-300">How it Works</Link>
                <Link href="/login" className="block hover:text-red-300">Safety</Link>
              </div>
            </div>
            <div>
              <h4 className="text-red-400 font-semibold mb-3">Legal</h4>
              <div className="space-y-2 text-sm text-gray-300">
                <Link href="/privacy-policy" className="block hover:text-red-300">Privacy Policy</Link>
                <Link href="/terms-and-conditions" className="block hover:text-red-300">Terms & Conditions</Link>
                <Link href="/login" className="block hover:text-red-300">Join Now | Login | Contact Us</Link>
              </div>
            </div>
          </div>
          <p className="text-center text-xs text-gray-500 mt-10">© 2026 Anangaya. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

/* ─── Main feed for logged-in users ─── */
export default function FeedPage() {
  const { user, accessToken } = useAuthStore();
  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [suggested, setSuggested] = useState([]);

  const fetchPosts = useCallback(async (p = 1) => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/posts?page=${p}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const list = Array.isArray(data) ? data : [];
      if (p === 1) setPosts(list);
      else setPosts((prev) => [...prev, ...list]);
      setHasMore(list.length === 10);
    } catch {}
    setLoading(false);
  }, [accessToken]);

  const fetchEvents = useCallback(async (p = 1) => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/events?page=${p}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const list = Array.isArray(data) ? data : [];
      if (p === 1) setEvents(list);
      else setEvents((prev) => [...prev, ...list]);
      setHasMore(list.length === 10);
    } catch {}
    setLoading(false);
  }, [accessToken]);

  const fetchSidebar = useCallback(async () => {
    if (!accessToken) return;
    try {
      const discoverRes = await axios.get('/api/discover?page=1', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const onlineRes = await axios.get('/api/online-users?limit=8', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const discoverList = Array.isArray(discoverRes.data) ? discoverRes.data : [];
      const onlineList = Array.isArray(onlineRes.data) ? onlineRes.data : [];
      setOnlineUsers(onlineList.map((u) => ({ ...u, isOnline: true })));
      setSuggested(discoverList.slice(0, 5));
    } catch {}
  }, [accessToken]);

  useEffect(() => {
    fetchPosts(1);
    fetchSidebar();
  }, [fetchPosts, fetchSidebar]);

  useEffect(() => {
    if (tab === 'events' && events.length === 0) fetchEvents(1);
  }, [tab, fetchEvents]);

  const handleNewPost = (post) => {
    setPosts((prev) => [post, ...prev]);
    setTimeout(() => fetchPosts(1), 500);
  };

  const handleNewEvent = (event) => {
    setEvents((prev) => [event, ...prev]);
    setTab('events');
  };

  const handleTabChange = (t) => {
    setTab(t);
    setPage(1);
    setHasMore(true);
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    if (tab === 'posts') fetchPosts(next);
    else fetchEvents(next);
  };

  if (!user) return <LandingPage />;

  const feedItems = tab === 'posts' ? posts : events;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_260px] gap-5">

        {/* Left sidebar */}
        <div className="hidden lg:flex flex-col gap-4">
          <ProfileCard />
          <OnlineUsers users={onlineUsers} />
        </div>

        {/* Feed */}
        <div className="flex flex-col gap-4">
          <StoryBar />

          {/* Tab switcher */}
          <div className="flex gap-1 bg-white rounded-xl border border-red-100 p-1 shadow-sm">
            <button onClick={() => handleTabChange('posts')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                tab === 'posts' ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm' : 'text-gray-500 hover:text-red-600'
              }`}>
              <FileText className="w-4 h-4" /> Posts
            </button>
            <button onClick={() => handleTabChange('events')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                tab === 'events' ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm' : 'text-gray-500 hover:text-red-600'
              }`}>
              <CalendarDays className="w-4 h-4" /> Events
            </button>
          </div>

          {tab === 'posts' && <CreatePost onPost={handleNewPost} />}
          {tab === 'events' && <CreateEvent onEvent={handleNewEvent} />}

          {loading && feedItems.length === 0 ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-red-100 p-4 animate-pulse">
                  <div className="flex gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-red-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-red-100 rounded w-1/3" />
                      <div className="h-2 bg-red-50 rounded w-1/4" />
                    </div>
                  </div>
                  <div className="h-24 bg-red-50 rounded-lg" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {tab === 'posts' && posts.map((post) => <PostCard key={post._id} post={post} />)}
              {tab === 'events' && events.map((event) => <EventCard key={event._id} event={event} />)}

              {feedItems.length === 0 && (
                <div className="bg-white rounded-xl border border-red-100 p-12 text-center text-gray-400">
                  {tab === 'posts'
                    ? <><Heart className="w-12 h-12 mx-auto mb-3 opacity-20 fill-red-600 text-red-200" /><p>No posts yet. Follow people to see their posts!</p></>
                    : <><CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-20" /><p>No events yet. Be the first to create one!</p></>
                  }
                </div>
              )}

              {hasMore && feedItems.length > 0 && (
                <button onClick={loadMore} disabled={loading}
                  className="py-3 text-red-600 text-sm font-medium bg-white hover:bg-red-50 rounded-xl transition-colors border border-red-100 disabled:opacity-50">
                  {loading ? 'Loading...' : 'Load more'}
                </button>
              )}
            </>
          )}
        </div>

        {/* Right sidebar */}
        <div className="hidden lg:flex flex-col gap-4">
          <SuggestedUsers users={suggested} />
          <PublicGallery />
          {!user.isPremium && (
            <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-xl p-5 text-white">
              <Crown className="w-8 h-8 mb-2 text-yellow-300" />
              <p className="font-bold text-lg mb-1">Go Premium</p>
              <p className="text-sm text-white/80 mb-4">Unlock unlimited messages and more.</p>
              <Link href="/premium" className="block text-center py-2 bg-white text-red-700 rounded-lg font-semibold text-sm hover:bg-red-50 transition-colors">
                Upgrade Now
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
