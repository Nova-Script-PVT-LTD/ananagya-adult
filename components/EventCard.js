'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Heart, MapPin, Calendar, Clock, Ticket, Users, ChevronDown, ChevronUp, MoreHorizontal } from 'lucide-react';
import axios from 'axios';
import useAuthStore from '@/store/authStore';
import { formatDistanceToNow } from '@/lib/utils';

const EVENT_TYPE_COLORS = {
  'Party': 'bg-purple-100 text-purple-600',
  'Private Event': 'bg-red-100 text-red-700',
  'Club Event': 'bg-blue-100 text-blue-600',
  'Social Gathering': 'bg-green-100 text-green-600',
  'Other': 'bg-gray-100 text-gray-600',
};

function YesNo({ value }) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${value ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
      {value ? 'Yes' : 'No'}
    </span>
  );
}

export default function EventCard({ event }) {
  const { user, accessToken } = useAuthStore();
  const [liked, setLiked] = useState(event.likes?.includes(user?.id));
  const [likeCount, setLikeCount] = useState(event.likes?.length || 0);
  const [expanded, setExpanded] = useState(false);

  const handleLike = async () => {
    if (!user) return;
    setLiked((p) => !p);
    setLikeCount((p) => liked ? p - 1 : p + 1);
    try {
      const { data } = await axios.post(`/api/events/${event._id}/like`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setLiked(data.liked);
      setLikeCount(data.count);
    } catch {
      setLiked((p) => !p);
      setLikeCount((p) => liked ? p + 1 : p - 1);
    }
  };

  const typeLabel = event.eventType === 'Other' && event.eventTypeOther
    ? event.eventTypeOther
    : event.eventType;

  const hasParticipation = (
    event.participation?.singleMale?.length ||
    event.participation?.singleFemale?.length ||
    event.participation?.couples?.length
  );

  const hasDressCode = event.dressCode?.ladiesDressCode || event.dressCode?.gentsDressCode;

  const r = event.refreshments || {};
  const hasRefreshments = r.foodProvided || r.softDrinksProvided || r.liquorProvided || r.bitesProvided || r.byof;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between p-4 pb-3">
        <Link href={`/profile/${event.author?._id}`} className="flex items-center gap-3">
          {event.author?.avatar ? (
            <img src={event.author.avatar} alt={event.author.username} className="w-10 h-10 rounded-full object-cover ring-2 ring-red-300" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-bold">
              {event.author?.username?.[0]?.toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-semibold text-sm text-gray-900 hover:text-red-700 transition-colors">
              {event.author?.displayName || event.author?.username}
            </p>
            <p className="text-xs text-gray-400">{formatDistanceToNow(event.createdAt)}</p>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${EVENT_TYPE_COLORS[event.eventType] || 'bg-gray-100 text-gray-600'}`}>
            {typeLabel}
          </span>
          <button className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Cover image */}
      {event.coverImage && (
        <img src={event.coverImage} alt={event.title} className="w-full max-h-64 object-cover" />
      )}

      {/* Event banner (no image) */}
      {!event.coverImage && (
        <div className="mx-4 rounded-xl bg-gradient-to-r from-red-600 via-red-700 to-red-700 p-5 text-white mb-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/70 mb-1">{typeLabel}</p>
          <h2 className="text-xl font-extrabold leading-tight">{event.title}</h2>
          {event.hostName && <p className="text-sm text-white/80 mt-1">Hosted by {event.hostName}</p>}
        </div>
      )}

      {/* Core info */}
      <div className="px-4 pt-3 pb-2 space-y-2">
        {event.coverImage && (
          <h2 className="text-lg font-bold text-gray-900">{event.title}</h2>
        )}

        {/* Date / Time / Location row */}
        <div className="flex flex-wrap gap-3 text-sm text-gray-600">
          {event.eventDate && (
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-red-400 flex-shrink-0" />
              {new Date(event.eventDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          )}
          {(event.startTime || event.endTime) && (
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-red-400 flex-shrink-0" />
              {event.startTime}{event.endTime ? ` – ${event.endTime}` : ''}
            </span>
          )}
          {(event.venue?.city || event.venue?.name) && (
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-red-400 flex-shrink-0" />
              {[event.venue.name, event.venue.city, event.venue.state, event.venue.country].filter(Boolean).join(', ')}
            </span>
          )}
          {event.ticketPrice && (
            <span className="flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-red-400 flex-shrink-0" />
              {event.ticketPrice}
              {event.paymentMethod && <span className="text-gray-400">· {event.paymentMethod === 'Other' ? event.paymentMethodOther : event.paymentMethod}</span>}
            </span>
          )}
        </div>

        {/* Description */}
        {event.description && (
          <p className="text-sm text-gray-700 leading-relaxed">{event.description}</p>
        )}
      </div>

      {/* Expandable details */}
      {(hasParticipation || hasDressCode || hasRefreshments || event.houseRules) && (
        <div className="px-4 pb-3">
          <button
            onClick={() => setExpanded((p) => !p)}
            className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-800 transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {expanded ? 'Show less' : 'Show full details'}
          </button>

          {expanded && (
            <div className="mt-3 space-y-4 border-t border-red-50 pt-3">

              {/* Participation */}
              {hasParticipation && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Participation
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {event.participation?.singleMale?.length > 0 && (
                      <div className="bg-blue-50 rounded-xl p-3">
                        <p className="text-xs font-bold text-blue-600 mb-1.5">Single Male</p>
                        <div className="flex flex-wrap gap-1">
                          {event.participation.singleMale.map((v) => (
                            <span key={v} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{v}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {event.participation?.singleFemale?.length > 0 && (
                      <div className="bg-red-600 rounded-xl p-3">
                        <p className="text-xs font-bold text-red-600 mb-1.5">Single Female</p>
                        <div className="flex flex-wrap gap-1">
                          {event.participation.singleFemale.map((v) => (
                            <span key={v} className="text-xs bg-red-600 text-red-600 px-2 py-0.5 rounded-full">{v}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {event.participation?.couples?.length > 0 && (
                      <div className="bg-red-50 rounded-xl p-3">
                        <p className="text-xs font-bold text-red-700 mb-1.5">Couples</p>
                        <div className="flex flex-wrap gap-1">
                          {event.participation.couples.map((v) => (
                            <span key={v} className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full">{v}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Dress Code */}
              {hasDressCode && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Dress Code</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {event.dressCode?.ladiesDressCode && (
                      <div className="bg-gray-50 rounded-lg p-2.5">
                        <p className="text-xs text-gray-400 mb-0.5">Ladies Dress</p>
                        <p className="font-medium text-gray-800">{event.dressCode.ladiesDressCode}</p>
                      </div>
                    )}
                    {event.dressCode?.ladiesColourCode && (
                      <div className="bg-gray-50 rounded-lg p-2.5">
                        <p className="text-xs text-gray-400 mb-0.5">Ladies Colour</p>
                        <p className="font-medium text-gray-800">{event.dressCode.ladiesColourCode}</p>
                      </div>
                    )}
                    {event.dressCode?.gentsDressCode && (
                      <div className="bg-gray-50 rounded-lg p-2.5">
                        <p className="text-xs text-gray-400 mb-0.5">Gents Dress</p>
                        <p className="font-medium text-gray-800">{event.dressCode.gentsDressCode}</p>
                      </div>
                    )}
                    {event.dressCode?.gentsColourCode && (
                      <div className="bg-gray-50 rounded-lg p-2.5">
                        <p className="text-xs text-gray-400 mb-0.5">Gents Colour</p>
                        <p className="font-medium text-gray-800">{event.dressCode.gentsColourCode}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Refreshments */}
              {hasRefreshments && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Refreshments</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { label: 'Food', val: r.foodProvided },
                      { label: 'Soft Drinks', val: r.softDrinksProvided },
                      { label: 'Liquor', val: r.liquorProvided },
                      { label: 'Bites / Snacks', val: r.bitesProvided },
                      { label: 'BYOF&D', val: r.byof },
                    ].map(({ label, val }) => (
                      <div key={label} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                        <span className="text-xs text-gray-600">{label}</span>
                        <YesNo value={val} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* House Rules */}
              {event.houseRules && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">House Rules</p>
                  <p className="text-sm text-gray-700 bg-amber-50 border border-amber-100 rounded-xl p-3 leading-relaxed">{event.houseRules}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Like bar */}
      {likeCount > 0 && (
        <div className="px-4 pb-1 flex items-center gap-1">
          <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
            <Heart className="w-3 h-3 text-white fill-white" />
          </div>
          <span className="text-xs text-gray-500 ml-1">{likeCount} {likeCount === 1 ? 'like' : 'likes'}</span>
        </div>
      )}

      {/* Actions */}
      <div className="px-4 py-2 border-t border-red-50 flex items-center gap-1">
        <button
          onClick={handleLike}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
            liked ? 'text-red-500 bg-red-50' : 'text-gray-500 hover:bg-red-50 hover:text-red-400'
          }`}
        >
          <Heart className={`w-5 h-5 ${liked ? 'fill-red-600 scale-110' : ''} transition-transform`} />
          Interested
        </button>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors flex-1 justify-center">
          <MapPin className="w-5 h-5" />
          Get Directions
        </button>
      </div>
    </div>
  );
}
