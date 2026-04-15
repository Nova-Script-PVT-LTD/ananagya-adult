'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import useAuthStore from '@/store/authStore';
import MatchCard from '@/components/MatchCard';
import { Search, MapPin, Users } from 'lucide-react';

const FILTERS = ['Everyone', 'Online', 'Near Me'];

export default function DiscoverPage() {
  const { accessToken } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [coords, setCoords] = useState(null);
  const [filter, setFilter] = useState('Everyone');
  const [search, setSearch] = useState('');

  const fetchUsers = async (p = 1, loc = null) => {
    if (!accessToken) return;
    setLoading(true);
    try {
      let url = `/api/discover?page=${p}`;
      if (loc) url += `&lat=${loc.lat}&lng=${loc.lng}`;
      const { data } = await axios.get(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (p === 1) setUsers(data);
      else setUsers((prev) => [...prev, ...data]);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchUsers(1); }, [accessToken]);

  const handleNearMe = () => {
    navigator.geolocation?.getCurrentPosition((pos) => {
      const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setCoords(loc);
      setFilter('Near Me');
      setPage(1);
      fetchUsers(1, loc);
    });
  };

  const handleFilter = (f) => {
    setFilter(f);
    if (f === 'Near Me') { handleNearMe(); return; }
    setPage(1);
    fetchUsers(1, null);
  };

  const displayed = users.filter((u) => {
    if (filter === 'Online' && !u.isOnline) return false;
    if (search && !u.username.toLowerCase().includes(search.toLowerCase()) &&
        !(u.displayName || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Discover People</h1>
          <p className="text-sm text-gray-500 mt-0.5">Find your perfect match nearby</p>
        </div>
        <div className="sm:ml-auto flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search people..."
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-full text-sm focus:outline-none focus:border-red-400 w-48"
            />
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => handleFilter(f)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-red-400 hover:text-red-500'
            }`}
          >
            {f === 'Near Me' && <MapPin className="w-3.5 h-3.5" />}
            {f === 'Online' && <span className="w-2 h-2 rounded-full bg-green-400" />}
            {f === 'Everyone' && <Users className="w-3.5 h-3.5" />}
            {f}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading && displayed.length === 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
              <div className="h-52 bg-gray-200" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-2/3" />
                <div className="h-8 bg-gray-200 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {displayed.map((u) => <MatchCard key={u._id} user={u} />)}
          </div>
          {displayed.length === 0 && !loading && (
            <div className="text-center py-20 text-gray-400 bg-white rounded-xl border border-gray-100">
              <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No people found</p>
              <p className="text-sm mt-1">Try adjusting your filters</p>
            </div>
          )}
          {displayed.length > 0 && !loading && (
            <button
              onClick={() => { const next = page + 1; setPage(next); fetchUsers(next, coords); }}
              className="mt-6 w-full py-3 text-red-500 text-sm font-medium bg-white hover:bg-red-50 rounded-xl transition-colors border border-red-100"
            >
              Load more
            </button>
          )}
        </>
      )}
    </div>
  );
}
