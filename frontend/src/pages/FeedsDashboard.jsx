import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import feedService from '../services/feedService';
import orderService from '../services/orderService';
import { formatPrice, capitalize } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  LayoutDashboard, Plus, Wheat, Package, ClipboardList,
  TrendingUp, Store, AlertCircle, ArrowRight, Scale
} from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, color, to }) => (
  <Link to={to || '#'} className="card p-5 hover:shadow-md transition">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={22} />
    </div>
    <div className="mt-4">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </Link>
);

const QuickAction = ({ icon: Icon, title, desc, to, color }) => (
  <Link to={to} className="card p-5 flex items-center gap-4 hover:border-amber-200 transition group">
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${color} group-hover:scale-105 transition`}>
      <Icon size={24} />
    </div>
    <div className="flex-1">
      <h3 className="font-semibold text-gray-900 group-hover:text-amber-600 transition">{title}</h3>
      <p className="text-sm text-gray-500">{desc}</p>
    </div>
    <ArrowRight size={20} className="text-gray-400 group-hover:text-amber-600 transition" />
  </Link>
);

const FeedsDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    listings: 0, orders: 0, completedSales: 0, revenue: 0
  });
  const [recentListings, setRecentListings] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [listingsRes, ordersRes] = await Promise.all([
        feedService.getMyFeeds({ per_page: 5 }).catch(() => ({ data: { data: [], pagination: { total: 0 } } })),
        orderService.getAll({ as: 'seller', per_page: 5 }).catch(() => ({ data: { data: [], pagination: { total: 0 } } })),
      ]);

      const listings = listingsRes.data.data || [];
      const orders = ordersRes.data.data || [];
      const completedOrders = orders.filter(o => o.status === 'completed');
      const totalRevenue = completedOrders.reduce((sum, o) => sum + parseFloat(o.offered_price), 0);

      setStats({
        listings: listingsRes.data.pagination?.total || 0,
        orders: ordersRes.data.pagination?.total || 0,
        completedSales: completedOrders.length,
        revenue: totalRevenue,
      });
      setRecentListings(listings);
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
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
            <Store size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Feeds Seller Dashboard</h1>
            <p className="text-gray-500">Manage your animal feeds inventory and sales</p>
          </div>
        </div>
        <p className="text-gray-500 mt-1">
          Welcome back, <span className="font-semibold text-gray-700">{user.name}</span>
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <QuickAction 
          icon={Plus} 
          title="List New Feed Product" 
          desc="Add hay, pellets, supplements for sale"
          to="/feeds/create"
          color="bg-amber-100 text-amber-600"
        />
        <QuickAction 
          icon={Package} 
          title="View My Listings" 
          desc="Manage your feed inventory"
          to="/my-feeds"
          color="bg-green-100 text-green-600"
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Wheat} label="Feed Listings" value={stats.listings} color="bg-amber-100 text-amber-600" to="/my-feeds" />
        <StatCard icon={ClipboardList} label="Pending Orders" value={stats.orders} color="bg-blue-100 text-blue-600" to="/orders" />
        <StatCard icon={Package} label="Completed Sales" value={stats.completedSales} color="bg-green-100 text-green-600" to="/orders" />
        <StatCard icon={TrendingUp} label="Total Revenue" value={`KES ${(stats.revenue / 1000).toFixed(1)}k`} color="bg-purple-100 text-purple-600" to="/orders" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Listings */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Wheat size={20} className="text-amber-600" />
                Recent Products
              </h2>
              <Link to="/my-feeds" className="text-sm text-amber-600 hover:underline">View All</Link>
            </div>
            
            {recentListings.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Wheat size={48} className="mx-auto mb-3 opacity-30" />
                <p>No products listed</p>
                <Link to="/feeds/create" className="text-amber-600 hover:underline text-sm mt-2 block">Create your first listing</Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentListings.slice(0, 5).map((l) => (
                  <div key={l.id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center text-lg">
                        🌾
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{l.feed_type ? capitalize(l.feed_type) : 'Feed Product'}</p>
                        <p className="text-xs text-gray-500">{l.quantity} {l.unit} available</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-amber-700 text-sm">{formatPrice(l.price_per_unit)}/{l.unit}</p>
                      <span className="badge bg-green-100 text-green-700 text-xs">Active</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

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

        {/* Right Column - Tips */}
        <div className="space-y-6">
          <div className="card p-6 bg-gradient-to-br from-amber-600 to-amber-700 text-white">
            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
              <TrendingUp size={20} />
              Seller Tips
            </h3>
            <ul className="space-y-3 text-sm text-amber-100">
              <li className="flex items-start gap-2">
                <span className="text-amber-300">•</span>
                Update your inventory quantities regularly
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-300">•</span>
                Include clear photos of your feed quality
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-300">•</span>
                Specify if delivery is available in description
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-300">•</span>
                Respond quickly to buyer inquiries
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedsDashboard;
