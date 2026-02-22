import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import listingService from '../services/listingService';
import { formatPrice, timeAgo, capitalize } from '../utils/formatters';
import { COUNTIES } from '../utils/constants';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import { Search, Filter, MapPin, Eye, Tag, X, Image as ImageIcon } from 'lucide-react';

const Marketplace = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: '', county: '', category: 'livestock', min_price: '', max_price: '', page: 1,
  });

  useEffect(() => { fetchListings(); }, [filters.page, filters.county, filters.category]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([key, val]) => { if (val) params[key] = val; });
      const res = await listingService.getAll(params);
      setListings(res.data.data || []);
      setPagination(res.data.pagination || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ ...filters, page: 1 });
    fetchListings();
  };

  const clearFilters = () => {
    setFilters({ search: '', county: '', category: 'livestock', min_price: '', max_price: '', page: 1 });
    setTimeout(fetchListings, 0);
  };

  const hasActiveFilters = filters.county || filters.min_price || filters.max_price || filters.search;

  // Get first image from photos JSON
  const getFirstImage = (photos) => {
    if (!photos) return null;
    try {
      const parsed = JSON.parse(photos);
      return parsed[0] || null;
    } catch {
      return photos; // If it's a single string
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Livestock Marketplace</h1>
        <p className="text-gray-500 mt-1">Browse livestock for sale across Kenya's ASAL regions</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="card p-4 mb-6">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search livestock..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input-field pl-10"
            />
          </div>
          <select
            value={filters.county}
            onChange={(e) => setFilters({ ...filters, county: e.target.value, page: 1 })}
            className="input-field md:w-48"
          >
            <option value="">All Counties</option>
            {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="btn-primary flex items-center justify-center gap-2">
            <Search size={16} /> Search
          </button>
        </form>

        {/* Price Filters */}
        <div className={`mt-3 flex flex-wrap gap-3 items-center ${showFilters ? 'block' : 'hidden md:flex'}`}>
          <input
            type="number"
            placeholder="Min Price"
            value={filters.min_price}
            onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
            className="input-field w-36"
          />
          <span className="text-gray-400">to</span>
          <input
            type="number"
            placeholder="Max Price"
            value={filters.max_price}
            onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
            className="input-field w-36"
          />
          <button onClick={handleSearch} className="text-sm text-primary-600 font-medium hover:underline">
            Apply Price
          </button>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1 text-sm text-red-500 hover:underline ml-auto">
              <X size={14} /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      {!loading && (
        <p className="text-sm text-gray-500 mb-4">
          Showing {listings.length} of {pagination.total || 0} listings
        </p>
      )}

      {/* Listings Grid */}
      {loading ? (
        <LoadingSpinner text="Loading listings..." />
      ) : listings.length === 0 ? (
        <EmptyState
          title="No listings found"
          message="Try adjusting your search or filters"
          action={hasActiveFilters && (
            <button onClick={clearFilters} className="btn-secondary text-sm mt-2">Clear Filters</button>
          )}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {listings.map((listing) => {
            const firstImage = getFirstImage(listing.photos);
            
            return (
              <Link to={`/listing/${listing.id}`} key={listing.id} className="card overflow-hidden group">
                {/* Image */}
                <div className="h-48 bg-gray-100 relative overflow-hidden">
                  {firstImage ? (
                    <img
                      src={`http://localhost/pastoralist-platform/backend/${firstImage}`}
                      alt={listing.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-primary-50">
                      <span className="text-5xl">
                        {listing.category === 'livestock' ? '🐄' : '🌾'}
                      </span>
                    </div>
                  )}
                  {listing.negotiable == 1 && (
                    <span className="absolute top-3 left-3 badge bg-accent-100 text-accent-800">
                      Negotiable
                    </span>
                  )}
                  {/* Image count indicator */}
                  {listing.photos && (
                    <span className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <ImageIcon size={12} />
                      {JSON.parse(listing.photos || '[]').length || 1}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition line-clamp-1 mb-1">
                    {listing.title}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-3 leading-relaxed">
                    {listing.description}
                  </p>

                  <div className="flex items-center justify-between mb-3">
                    <span className="text-lg font-bold text-primary-700">{formatPrice(listing.price)}</span>
                    <span className="badge bg-primary-50 text-primary-700">
                      <Tag size={12} className="mr-1" />
                      {capitalize(listing.category)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} /> {listing.county}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye size={12} /> {listing.views_count || 0}
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-500">{listing.seller_name}</span>
                    <span className="text-xs text-gray-400">{timeAgo(listing.created_at)}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <Pagination
        page={filters.page}
        totalPages={pagination.total_pages || 1}
        onPageChange={(p) => setFilters({ ...filters, page: p })}
      />
    </div>
  );
};

export default Marketplace;
