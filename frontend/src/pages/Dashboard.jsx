import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import livestockService from '../services/livestockService';
import listingService from '../services/listingService';
import orderService from '../services/orderService';
import { formatPrice, capitalize } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  LayoutDashboard, Plus, ShoppingBag, Package, ClipboardList,
  TrendingUp, Wheat, ArrowRight
} from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, color, to }) => (
  <Link to={to || '#'} className="card p-5 flex items-center gap-4 hover:border-primary-200 transition">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={22} />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </Link>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    livestock: 0, listings: 0, feeds: 0, orders: 0, species: []
  });
  const [recentListings, setRecentListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      if (user.role === 'pastoralist' || user.role === 'admin') {
        const [livestockRes, listingsRes, ordersRes] = await Promise.all([
          livestockService.getStats().catch(() => ({ data: { data: { total_animals: 0, by_species: [] } } })),
          listingService.getMyListings({ per_page: 5 }).catch(() => ({ data: { data: [], pagination: { total: 0 } } })),
          orderService.getAll({ as: 'seller', per_page: 1 }).catch(() => ({ data: { pagination: { total: 0 } } })),
        ]);
        setStats({
          livestock: livestockRes.data.data.total_animals || 0,
          listings: listingsRes.data.pagination?.total || 0,
          orders: ordersRes.data.pagination?.total || 0,
          species: livestockRes.data.data.by_species || [],
        });
        setRecentListings(listingsRes.data.data || []);
      } else {
        const ordersRes = await orderService.getAll({ as: 'buyer', per_page: 1 }).catch(() => ({ data: { pagination: { total: 0 } } }));
        setStats({ ...stats, orders: ordersRes.data.pagination?.total || 0 });
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <LayoutDashboard className="text-primary-600" size={28} />
            Dashboard
          </h1>
          <p className="text-gray-500 mt-1">Welcome back, <span className="font-semibold text-gray-700">{user.name}</span></p>
        </div>
        
        {/* Quick Actions */}
        {(user.role === 'pastoralist' || user.role === 'admin') && (
          <div className="flex flex-wrap gap-3">
            <Link to="/listings/create" className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={16} /> Sell Livestock
            </Link>
            <Link to="/listings/create" className="btn-secondary flex items-center gap-2 text-sm !border-accent-500 !text-accent-600 hover:!bg-accent-50">
              <Wheat size={16} /> Sell Feeds
            </Link>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {(user.role === 'pastoralist' || user.role === 'admin') && (
          <>
            <StatCard icon={Package} label="My Livestock" value={stats.livestock} color="bg-blue-100 text-blue-600" to="/livestock" />
            <StatCard icon={ShoppingBag} label="Active Listings" value={stats.listings} color="bg-green-100 text-green-600" to="/my-listings" />
          </>
        )}
        <StatCard icon={ClipboardList} label="Orders" value={stats.orders} color="bg-purple-100 text-purple-600" to="/orders" />
        <StatCard icon={TrendingUp} label="Profile Views" value="—" color="bg-accent-100 text-accent-600" to="/profile" />
      </div>

      {/* Quick Links for Buyers */}
      {user.role === 'buyer' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <Link to="/marketplace" className="card p-6 flex items-center gap-4 hover:border-primary-200">
            <div className="w-14 h-14 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center">
              <ShoppingBag size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">Browse Livestock</h3>
              <p className="text-sm text-gray-500">Find cattle, goats, sheep, and more</p>
            </div>
            <ArrowRight size={20} className="text-gray-400" />
          </Link>
          <Link to="/feeds" className="card p-6 flex items-center gap-4 hover:border-primary-200">
            <div className="w-14 h-14 bg-accent-100 text-accent-600 rounded-xl flex items-center justify-center">
              <Wheat size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">Browse Feeds</h3>
              <p className="text-sm text-gray-500">Find hay, supplements, and fodder</p>
            </div>
            <ArrowRight size={20} className="text-gray-400" />
          </Link>
        </div>
      )}

      {/* Herd Breakdown */}
      {stats.species.length > 0 && (
        <div className="card p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Herd Breakdown</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {stats.species.map((s) => (
              <div key={s.species} className="text-center p-3 bg-gray-50 rounded-xl">
                <div className="text-2xl mb-1">
                  {{ cattle: '🐄', goat: '🐐', sheep: '🐑', camel: '🐫', donkey: '🫏', poultry: '🐔' }[s.species] || '🐾'}
                </div>
                <div className="text-xl font-bold text-gray-900">{s.count}</div>
                <div className="text-xs text-gray-500">{capitalize(s.species)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Listings */}
      {recentListings.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">My Recent Listings</h2>
            <Link to="/my-listings" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentListings.map((l) => (
              <Link key={l.id} to={`/listing/${l.id}`} className="flex items-center justify-between py-3 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center text-lg">
                    {l.category === 'livestock' ? '🐄' : '🌾'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{l.title}</p>
                    <p className="text-xs text-gray-500">{l.county}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-primary-700 text-sm">{formatPrice(l.price)}</p>
                  <span className={`badge text-xs ${l.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {capitalize(l.status)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
