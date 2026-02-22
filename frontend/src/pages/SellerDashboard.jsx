import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import livestockService from '../services/livestockService';
import listingService from '../services/listingService';
import orderService from '../services/orderService';
import { formatPrice, capitalize } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  LayoutDashboard, Plus, Package, ShoppingBag, ClipboardList,
  TrendingUp, Users, DollarSign, AlertCircle, ArrowRight, Tag
} from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, color, to, trend }) => (
  <Link to={to || '#'} className="card p-5 hover:shadow-md transition">
    <div className="flex items-start justify-between">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} />
      </div>
      {trend && <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">{trend}</span>}
    </div>
    <div className="mt-4">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </Link>
);

const QuickAction = ({ icon: Icon, title, desc, to, color }) => (
  <Link to={to} className="card p-5 flex items-center gap-4 hover:border-primary-200 transition group">
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${color} group-hover:scale-105 transition`}>
      <Icon size={24} />
    </div>
    <div className="flex-1">
      <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition">{title}</h3>
      <p className="text-sm text-gray-500">{desc}</p>
    </div>
    <ArrowRight size={20} className="text-gray-400 group-hover:text-primary-600 transition" />
  </Link>
);

const SellerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    livestock: 0, listings: 0, orders: 0, completedSales: 0, revenue: 0, species: []
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [livestockRes, listingsRes, ordersRes] = await Promise.all([
        livestockService.getStats().catch(() => ({ data: { data: { total_animals: 0, by_species: [] } } })),
        listingService.getMyListings({ per_page: 5 }).catch(() => ({ data: { data: [], pagination: { total: 0 } } })),
        orderService.getAll({ as: 'seller', per_page: 5 }).catch(() => ({ data: { data: [], pagination: { total: 0 } } })),
      ]);

      const orders = ordersRes.data.data || [];
      const completedOrders = orders.filter(o => o.status === 'completed');
      const totalRevenue = completedOrders.reduce((sum, o) => sum + parseFloat(o.offered_price), 0);

      setStats({
        livestock: livestockRes.data.data.total_animals || 0,
        listings: listingsRes.data.pagination?.total || 0,
        orders: ordersRes.data.pagination?.total || 0,
        completedSales: completedOrders.length,
        revenue: totalRevenue,
        species: livestockRes.data.data.by_species || [],
      });
      setRecentOrders(orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <LayoutDashboard className="text-primary-600" size={28} />
          Seller Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          Welcome back, <span className="font-semibold text-gray-700">{user.name}</span>. Manage your livestock and sales.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <QuickAction 
          icon={Plus} 
          title="Add New Animal" 
          desc="Register livestock to your herd"
          to="/livestock/add"
          color="bg-blue-100 text-blue-600"
        />
        <QuickAction 
          icon={Tag} 
          title="Create Listing" 
          desc="List animals or feeds for sale"
          to="/listings/create"
          color="bg-green-100 text-green-600"
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Package} label="My Livestock" value={stats.livestock} color="bg-blue-100 text-blue-600" to="/livestock" />
        <StatCard icon={ShoppingBag} label="Active Listings" value={stats.listings} color="bg-green-100 text-green-600" to="/my-listings" />
        <StatCard icon={ClipboardList} label="Pending Orders" value={stats.orders} color="bg-purple-100 text-purple-600" to="/orders" trend={stats.orders > 0 ? `${stats.orders} new` : null} />
        <StatCard icon={DollarSign} label="Total Revenue" value={`KES ${(stats.revenue / 1000).toFixed(1)}k`} color="bg-accent-100 text-accent-600" to="/orders" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Herd Breakdown */}
          {stats.species.length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Package size={20} className="text-primary-600" />
                Herd Breakdown
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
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

          {/* Recent Orders */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <ClipboardList size={20} className="text-primary-600" />
                Recent Orders
              </h2>
              <Link to="/orders" className="text-sm text-primary-600 hover:underline">View All</Link>
            </div>
            
            {recentOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <ClipboardList size={48} className="mx-auto mb-3 opacity-30" />
                <p>No orders yet</p>
                <p className="text-sm">Create listings to start receiving offers</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentOrders.slice(0, 3).map((o) => (
                  <div key={o.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{o.listing_title}</p>
                      <p className="text-xs text-gray-500">Buyer: {o.buyer_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary-700 text-sm">{formatPrice(o.offered_price)}</p>
                      <span className={`badge text-xs ${
                        o.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        o.status === 'accepted' ? 'bg-green-100 text-green-700' :
                        o.status === 'completed' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {capitalize(o.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Tips & Info */}
        <div className="space-y-6">
          <div className="card p-6 bg-gradient-to-br from-primary-600 to-primary-700 text-white">
            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
              <TrendingUp size={20} />
              Seller Tips
            </h3>
            <ul className="space-y-3 text-sm text-primary-100">
              <li className="flex items-start gap-2">
                <span className="text-primary-300">•</span>
                Add clear photos of your livestock
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-300">•</span>
                Respond to offers within 24 hours
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-300">•</span>
                Keep your livestock records updated
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-300">•</span>
                Verify buyer identity before meeting
              </li>
            </ul>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Users size={20} className="text-primary-600" />
              Quick Links
            </h3>
            <div className="space-y-2">
              <Link to="/livestock" className="block p-3 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
                → Manage My Livestock
              </Link>
              <Link to="/my-listings" className="block p-3 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
                → View My Listings
              </Link>
              <Link to="/orders" className="block p-3 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
                → Manage Orders
              </Link>
              <Link to="/messages" className="block p-3 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
                → Messages with Buyers
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
