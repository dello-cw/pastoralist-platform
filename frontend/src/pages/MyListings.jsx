import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import listingService from '../services/listingService';
import { formatPrice, capitalize, timeAgo } from '../utils/formatters';
import { LISTING_STATUS } from '../utils/constants';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';
import { Plus, Eye, Edit, Trash2, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';

const MyListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchListings(); }, []);

  const fetchListings = async () => {
    try {
      const res = await listingService.getMyListings({ per_page: 50 });
      setListings(res.data.data || []);
    } catch {} finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await listingService.delete(id);
      toast.success('Listing deleted');
      setListings(listings.filter((l) => l.id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Listings</h1>
        <Link to="/listings/create" className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} /> New Listing
        </Link>
      </div>

      {listings.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="No listings yet" message="Create your first listing to start selling"
          action={<Link to="/listings/create" className="btn-primary mt-3 text-sm">Create Listing</Link>} />
      ) : (
        <div className="space-y-3">
          {listings.map((l) => (
            <div key={l.id} className="card p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-16 h-16 bg-primary-50 rounded-xl flex items-center justify-center text-2xl shrink-0">
                {l.category === 'livestock' ? '🐄' : '🌾'}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/listing/${l.id}`} className="font-semibold text-gray-900 hover:text-primary-600">{l.title}</Link>
                <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                  <span>{l.county}</span>
                  <StatusBadge status={l.status} map={LISTING_STATUS} />
                  <span>{timeAgo(l.created_at)}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-bold text-primary-700">{formatPrice(l.price)}</p>
                <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                  <Eye size={12} /> {l.views_count || 0} views
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Link to={`/listing/${l.id}`} className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg"><Eye size={16} /></Link>
                <button onClick={() => handleDelete(l.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyListings;
