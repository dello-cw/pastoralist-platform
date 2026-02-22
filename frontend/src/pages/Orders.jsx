import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';
import { formatPrice, timeAgo } from '../utils/formatters';
import { ORDER_STATUS } from '../utils/constants';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';
import { ClipboardList, Check, X, ArrowRightLeft, MessageSquare, Bell } from 'lucide-react';
import toast from 'react-hot-toast';

const Orders = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const isSeller = user.role === 'pastoralist' || user.role === 'feed_seller' || user.role === 'admin';
  const isBuyer = user.role === 'buyer';

  // Default tab based on role
  const [tab, setTab] = useState(isSeller ? 'seller' : 'buyer');
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchOrders(); }, [tab]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getAll({ as: tab, per_page: 50 });
      setOrders(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      let message = '';
      if (action === 'accept') {
        await orderService.accept(id);
        message = 'Offer accepted! Buyer has been notified.';
      } else if (action === 'reject') {
        await orderService.reject(id);
        message = 'Offer declined. Buyer has been notified.';
      } else if (action === 'complete') {
        await orderService.complete(id);
        message = 'Transaction completed! Both parties notified.';
      }
      toast.success(message);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const startChat = (otherUserId) => {
    navigate('/messages', { state: { startChatWith: otherUserId } });
  };

  const getActionButtons = (order) => {
    if (tab === 'seller' && order.status === 'pending') {
      return (
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
          <button onClick={() => handleAction(order.id, 'accept')}
            className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">
            <Check size={14} /> Accept Offer
          </button>
          <button onClick={() => handleAction(order.id, 'reject')}
            className="flex items-center gap-1 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200">
            <X size={14} /> Decline
          </button>
          <button onClick={() => startChat(order.buyer_id)}
            className="flex items-center gap-1 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 ml-auto">
            <MessageSquare size={14} /> Chat Buyer
          </button>
        </div>
      );
    }
    
    if (order.status === 'accepted') {
      return (
        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2">
          <button onClick={() => handleAction(order.id, 'complete')}
            className="flex items-center gap-1 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700">
            <ArrowRightLeft size={14} /> Mark Completed
          </button>
          <button onClick={() => startChat(tab === 'buyer' ? order.seller_id : order.buyer_id)}
            className="flex items-center gap-1 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200">
            <MessageSquare size={14} /> Chat {tab === 'buyer' ? 'Seller' : 'Buyer'}
          </button>
        </div>
      );
    }
    
    // Default chat button
    return (
      <div className="mt-4 pt-4 border-t border-gray-100">
        <button onClick={() => startChat(tab === 'buyer' ? order.seller_id : order.buyer_id)}
          className="flex items-center gap-1 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200">
          <MessageSquare size={14} /> Chat {tab === 'buyer' ? 'Seller' : 'Buyer'}
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <ClipboardList size={28} className="text-primary-600" />
        <h1 className="text-3xl font-bold text-gray-900">
          {isSeller ? 'Sales Orders' : 'My Purchases'}
        </h1>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
        <Bell size={20} className="text-blue-600 mt-0.5" />
        <div>
          <p className="text-sm text-blue-800">
            <strong>Notifications enabled:</strong> You'll receive instant notifications when orders are updated.
          </p>
        </div>
      </div>

      {/* Tabs - Only show if user has both roles (admin/legacy) */}
      {/* For strict separation, we hide tabs and force correct view */}
      {/* 
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-8 w-fit">
        {['buyer', 'seller'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition ${tab === t ? 'bg-white shadow text-primary-700' : 'text-gray-500'}`}>
            {t === 'buyer' ? 'My Purchases' : 'My Sales'}
          </button>
        ))}
      </div>
      */}

      {loading ? <LoadingSpinner /> : orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No orders yet" 
          message={isBuyer ? 'Browse the marketplace and make your first offer!' : 'List your products to start receiving offers!'} 
          action={
            <Link to={isBuyer ? '/marketplace' : (user.role === 'feed_seller' ? '/feeds/create' : '/listings/create')} className="btn-primary mt-3 text-sm">
              {isBuyer ? 'Browse Marketplace' : 'Create Listing'}
            </Link>
          } />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="card p-5 hover:shadow-md transition">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Link to={o.category === 'feeds' ? `/feeds/${o.listing_id}` : `/listing/${o.listing_id}`} className="font-semibold text-gray-900 hover:text-primary-600">
                      {o.listing_title}
                    </Link>
                    <StatusBadge status={o.status} map={ORDER_STATUS} />
                  </div>
                  
                  <div className="text-sm text-gray-500 space-y-1">
                    <p>
                      {isBuyer ? (
                        <>Seller: <span className="font-medium">{o.seller_name}</span></>
                      ) : (
                        <>Buyer: <span className="font-medium">{o.buyer_name}</span></>
                      )}
                    </p>
                    {o.message && <p className="italic text-gray-400">"{o.message}"</p>}
                    <p className="text-xs text-gray-400">{timeAgo(o.created_at)}</p>
                  </div>
                </div>
                
                <div className="text-right shrink-0">
                  <p className="text-sm text-gray-500">Your {isBuyer ? 'offer' : 'asking price'}</p>
                  <p className="text-2xl font-bold text-primary-700">{formatPrice(o.offered_price)}</p>
                  <p className="text-xs text-gray-400">Listed: {formatPrice(o.listing_price)}</p>
                </div>
              </div>

              {/* Action Buttons */}
              {getActionButtons(o)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
