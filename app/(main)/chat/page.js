'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import axios from 'axios';
import useAuthStore from '@/store/authStore';
import { Send, MessageCircle, Crown, Heart, ArrowLeft, Search } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from '@/lib/utils';

function ChatInner() {
  const { user, accessToken } = useAuthStore();
  const searchParams = useSearchParams();
  const targetUserId = searchParams.get('user');

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isPremium, setIsPremium] = useState(user?.isPremium || false);
  // Mobile: 'list' | 'chat'
  const [mobileView, setMobileView] = useState('list');
  const messagesEndRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    if (!accessToken) return;
    fetch('/api/subscription', { headers: { Authorization: `Bearer ${accessToken}` } })
      .then((r) => r.json())
      .then((d) => setIsPremium(d.isPremium))
      .catch(() => {});
  }, [accessToken]);

  const loadConversations = () => {
    if (!accessToken) return;
    axios.get('/api/messages', { headers: { Authorization: `Bearer ${accessToken}` } })
      .then(({ data }) => setConversations(data))
      .catch(() => {});
  };

  useEffect(() => { loadConversations(); }, [accessToken]);

  const loadMessages = () => {
    if (!activeConv || !accessToken) return;
    axios.get(`/api/messages/${activeConv._id}`, { headers: { Authorization: `Bearer ${accessToken}` } })
      .then(({ data }) => setMessages(data))
      .catch(() => {});
  };

  useEffect(() => {
    loadMessages();
    clearInterval(pollRef.current);
    if (activeConv) pollRef.current = setInterval(loadMessages, 3000);
    return () => clearInterval(pollRef.current);
  }, [activeConv, accessToken]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openConversation = (conv) => {
    setActiveConv(conv);
    setMobileView('chat');
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    try {
      const body = activeConv
        ? { conversationId: activeConv._id, content: input }
        : { recipientId: targetUserId, content: input };
      const { data } = await axios.post('/api/messages', body, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setMessages((prev) => [...prev, data]);
      setInput('');
      loadConversations();
      if (!activeConv) {
        const { data: convs } = await axios.get('/api/messages', { headers: { Authorization: `Bearer ${accessToken}` } });
        setConversations(convs);
        setActiveConv(convs[0]);
        setMobileView('chat');
      }
    } catch {}
    setLoading(false);
  };

  const getOtherParticipant = (conv) =>
    conv.participants?.find((p) => p._id !== user?.id) || conv.participants?.[0];

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500">Please <Link href="/login" className="text-red-600 font-semibold">sign in</Link> to use chat.</p>
      </div>
    );
  }

  if (!isPremium) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-8 sm:p-10">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Crown className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Premium Feature</h2>
          <p className="text-gray-500 mb-6">Upgrade to Premium to send unlimited messages and connect with anyone.</p>
          <Link href="/premium"
            className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-full font-semibold hover:from-red-700 hover:to-red-800 transition-all shadow-md">
            <Heart className="w-4 h-4 fill-white" /> Unlock Premium
          </Link>
        </div>
      </div>
    );
  }

  const otherInActive = activeConv ? getOtherParticipant(activeConv) : null;

  return (
    <div className="max-w-5xl mx-auto px-0 sm:px-4 py-0 sm:py-6 h-[calc(100vh-3.5rem)]">
      <div className="bg-white sm:rounded-xl shadow-sm border-0 sm:border border-red-100 overflow-hidden flex h-full">

        {/* ── Conversations sidebar ── */}
        <div className={`
          flex-shrink-0 flex flex-col border-r border-red-50
          w-full sm:w-72
          ${mobileView === 'chat' ? 'hidden sm:flex' : 'flex'}
        `}>
          {/* Header */}
          <div className="p-4 border-b border-red-50 bg-gradient-to-r from-red-600 to-red-700">
            <h2 className="font-bold text-white text-lg">Messages</h2>
          </div>

          {/* Search (cosmetic) */}
          <div className="px-3 py-2 border-b border-red-50">
            <div className="flex items-center gap-2 bg-red-50 rounded-full px-3 py-1.5">
              <Search className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
              <span className="text-xs text-gray-400">Search conversations...</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-6 text-sm text-gray-400 text-center mt-8">
                <MessageCircle className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p>No conversations yet</p>
                <p className="text-xs mt-1 text-gray-300">Start chatting from someone&apos;s profile</p>
              </div>
            ) : (
              conversations.map((conv) => {
                const other = getOtherParticipant(conv);
                const isActive = activeConv?._id === conv._id;
                return (
                  <button key={conv._id} onClick={() => openConversation(conv)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 hover:bg-red-50 transition-colors text-left border-b border-red-50/50 ${isActive ? 'bg-red-50 border-r-2 border-r-red-600' : ''}`}>
                    <div className="relative flex-shrink-0">
                      {other?.avatar ? (
                        <img src={other.avatar} alt={other.username} className="w-11 h-11 rounded-full object-cover" />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-bold">
                          {other?.username?.[0]?.toUpperCase()}
                        </div>
                      )}
                      {other?.isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-900 truncate">{other?.displayName || other?.username}</p>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{conv.lastMessage?.content || 'No messages yet'}</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ── Chat area ── */}
        <div className={`
          flex-1 flex flex-col min-w-0
          ${mobileView === 'list' ? 'hidden sm:flex' : 'flex'}
        `}>
          {activeConv ? (
            <>
              {/* Chat header */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-red-50 bg-gradient-to-r from-red-600 to-red-700 flex-shrink-0">
                {/* Back button — mobile only */}
                <button onClick={() => setMobileView('list')} className="sm:hidden text-white/80 hover:text-white mr-1">
                  <ArrowLeft className="w-5 h-5" />
                </button>
                {otherInActive?.avatar ? (
                  <img src={otherInActive.avatar} alt={otherInActive.username} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {otherInActive?.username?.[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-white truncate">{otherInActive?.displayName || otherInActive?.username}</p>
                  <p className="text-xs text-white/70">{otherInActive?.isOnline ? '🟢 Online' : 'Offline'}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-red-50/20">
                {messages.length === 0 && (
                  <div className="text-center text-gray-400 text-sm py-8">
                    <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-20" />
                    Say hello!
                  </div>
                )}
                {messages.map((msg) => {
                  const isMe = msg.sender?._id === user.id || msg.sender === user.id;
                  return (
                    <div key={msg._id} className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                      {!isMe && (
                        otherInActive?.avatar
                          ? <img src={otherInActive.avatar} alt="" className="w-6 h-6 rounded-full object-cover flex-shrink-0 mb-1" />
                          : <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mb-1">{otherInActive?.username?.[0]?.toUpperCase()}</div>
                      )}
                      <div className={`max-w-[70%] sm:max-w-xs px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                        isMe
                          ? 'bg-gradient-to-r from-red-600 to-red-700 text-white rounded-br-sm'
                          : 'bg-white text-gray-800 rounded-bl-sm border border-red-100'
                      }`}>
                        <p className="leading-relaxed">{msg.content}</p>
                        <p className={`text-xs mt-1 ${isMe ? 'text-white/60' : 'text-gray-400'}`}>{formatDistanceToNow(msg.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="p-3 sm:p-4 border-t border-red-100 flex gap-2 bg-white flex-shrink-0">
                <input value={input} onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 border border-red-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 min-w-0" />
                <button type="submit" disabled={loading || !input.trim()}
                  className="w-10 h-10 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-full flex items-center justify-center hover:from-red-700 hover:to-red-800 disabled:opacity-50 transition-all flex-shrink-0 shadow-sm">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            /* No conversation selected — desktop empty state */
            <div className="flex-1 flex items-center justify-center text-gray-400 bg-red-50/20">
              <div className="text-center px-4">
                <Heart className="w-14 h-14 mx-auto mb-4 opacity-10 fill-red-600 text-red-300" />
                <p className="font-semibold text-gray-500">Select a conversation</p>
                <p className="text-sm text-gray-400 mt-1">or start one from someone&apos;s profile</p>
                {targetUserId && (
                  <form onSubmit={sendMessage} className="mt-6 flex gap-2 max-w-sm mx-auto">
                    <input value={input} onChange={(e) => setInput(e.target.value)}
                      placeholder="Send a message..."
                      className="flex-1 border border-red-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-red-400 min-w-0" />
                    <button type="submit" disabled={loading || !input.trim()}
                      className="w-10 h-10 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-full flex items-center justify-center disabled:opacity-50 flex-shrink-0">
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen text-gray-400">Loading...</div>}>
      <ChatInner />
    </Suspense>
  );
}
