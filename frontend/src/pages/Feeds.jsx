import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import feedService from '../services/feedService';
import { formatPrice, capitalize } from '../utils/formatters';
import { COUNTIES, FEED_TYPES } from '../utils/constants';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import { Search, MapPin, Package, User, ArrowRight } from 'lucide-react';

const Feeds = () => {
  const [feeds, setFeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    search: '', feed_type: '', county: '', page: 1,
  });

  useEffect(() => { fetchFeeds(); }, [filters.page, filters.feed_type, filters.county]);

  const fetchFeeds = async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
      const res = await feedService.getAll(params);
      setFeeds(res.data.data || []);
      setPagination(res.data.pagination || {});
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSearch = (e) => { e.preventDefault(); setFilters({ ...filters, page: 1 }); fetchFeeds(); };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Animal Feeds Market</h1>
        <p className="text-gray-500 mt-1">Browse quality hay, supplements, and fodder</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search feeds..." value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="input-field pl-10" />
          </div>
          <select value={filters.feed_type} onChange={(e) => setFilters({ ...filters, feed_type: e.target.value, page: 1 })} className="input-field md:w-48">
            <option value="">All Types</option>
            {FEED_TYPES.map((t) => <option key={t} value={t}>{capitalize(t)}</option>)}
          </select>
          <select value={filters.county} onChange={(e) => setFilters({ ...filters, county: e.target.value, page: 1 })} className="input-field md:w-48">
            <option value="">All Counties</option>
            {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      {loading ? <LoadingSpinner text="Loading feeds..." /> : feeds.length === 0 ? (
        <EmptyState title="No feeds found" message="Try different search criteria" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {feeds.map((feed) => (
            <Link to={`/feeds/${feed.id}`} key={feed.id} className="card overflow-hidden group hover:shadow-lg transition">
              <div className="h-48 bg-amber-50 flex items-center justify-center relative overflow-hidden">
                {feed.photo ? (
                  <img src={`http://localhost/pastoralist-platform/backend/${feed.photo}`}
                    alt={feed.feed_type} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                ) : (
                  <span className="text-6xl">🌾</span>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
              </div>
              
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="badge bg-amber-100 text-amber-800">
                    {capitalize(feed.feed_type)}
                  </span>
                  <span className="text-xs text-gray-500">{feed.quantity} {feed.unit} left</span>
                </div>
                
                <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">
                  {feed.brand || capitalize(feed.feed_type)}
                </h3>
                
                <p className="text-sm text-gray-500 mb-3 line-clamp-2">{feed.description}</p>
                
                <div className="flex items-end justify-between mt-auto">
                  <div>
                    <span className="text-lg font-bold text-primary-700">
                      {formatPrice(feed.price_per_unit)}
                    </span>
                    <span className="text-xs text-gray-400">/{feed.unit}</span>
                  </div>
                  <span className="text-primary-600 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                    View <ArrowRight size={14} />
                  </span>
                </div>
                
                <div className="flex items-center gap-3 text-xs text-gray-400 pt-3 mt-3 border-t border-gray-100">
                  <span className="flex items-center gap-1"><MapPin size={12} /> {feed.county}</span>
                  <span className="flex items-center gap-1 ml-auto"><User size={12} /> {feed.seller_name}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Pagination page={filters.page} totalPages={pagination.total_pages || 1}
        onPageChange={(p) => setFilters({ ...filters, page: p })} />
    </div>
  );
};

export default Feeds;
