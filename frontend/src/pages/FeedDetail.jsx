import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import feedService from '../services/feedService';
import chatService from '../services/chatService';
import { formatPrice, capitalize } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { MapPin, Phone, Star, Eye, Package, ArrowLeft, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const FeedDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [feed, setFeed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatMsg, setChatMsg] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const res = await feedService.getOne(id);
        setFeed(res.data.data);
      } catch {
        toast.error('Feed product not found');
        navigate('/feeds');
      } finally {
        setLoading(false);
      }
    };
    fetchFeed();
  }, [id, navigate]);

  const handleChat = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!chatMsg.trim()) return toast.error('Message required');

    setSending(true);
    try {
      await chatService.initiate({
        item_id: feed.id,     // Changed from listing_id
        type: 'feed',         // Explicitly specify feed
        message: `[Inquiry about ${feed.feed_type}]: ${chatMsg}`
      });
      toast.success('Message sent to seller!');
      navigate('/messages');
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!feed) return null;

  const isOwner = user && user.id == feed.seller_id;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <ArrowLeft size={16} /> Back to feeds
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card overflow-hidden">
            <div className="h-72 md:h-96 bg-amber-50 flex items-center justify-center">
              {feed.photo ? (
                <img src={`http://localhost/pastoralist-platform/backend/${feed.photo}`} alt={feed.feed_type} className="w-full h-full object-cover" />
              ) : (
                <span className="text-8xl">🌾</span>
              )}
            </div>
          </div>

          <div className="card p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="badge bg-amber-100 text-amber-800 mb-2">
                  <Package size={12} className="mr-1 inline" /> {capitalize(feed.feed_type)}
                </span>
                <h1 className="text-3xl font-bold text-gray-900">{feed.brand || capitalize(feed.feed_type)}</h1>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary-700">{formatPrice(feed.price_per_unit)}</p>
                <p className="text-sm text-gray-500">per {feed.unit}</p>
              </div>
            </div>

            <div className="flex gap-6 text-sm text-gray-500 mb-6 border-b border-gray-100 pb-6">
              <span className="flex items-center gap-1"><MapPin size={16} /> {feed.county}</span>
              <span className="flex items-center gap-1"><Package size={16} /> {feed.quantity} {feed.unit} available</span>
              <span className="flex items-center gap-1"><Eye size={16} /> Viewed recently</span>
            </div>

            <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600 whitespace-pre-line">{feed.description}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Seller</h3>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-lg font-bold">
                {feed.seller_name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{feed.seller_name}</p>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <MapPin size={12} /> {feed.seller_county}
                </div>
              </div>
            </div>
            
            {!isOwner && (
              <div className="space-y-3 mt-6">
                {!showChat ? (
                  <>
                    <button 
                      onClick={() => user ? setShowChat(true) : navigate('/login')}
                      className="w-full btn-primary flex items-center justify-center gap-2"
                    >
                      <MessageSquare size={18} /> Chat with Seller
                    </button>
                    <a 
                      href={`tel:${feed.seller_phone}`}
                      className="w-full btn-secondary flex items-center justify-center gap-2"
                    >
                      <Phone size={18} /> Call Seller
                    </a>
                  </>
                ) : (
                  <form onSubmit={handleChat} className="space-y-3">
                    <textarea 
                      value={chatMsg}
                      onChange={(e) => setChatMsg(e.target.value)}
                      className="input-field"
                      rows="3"
                      placeholder="Hi, is this still available?"
                      autoFocus
                    />
                    <button type="submit" disabled={sending} className="w-full btn-primary">
                      {sending ? 'Sending...' : 'Send Message'}
                    </button>
                    <button type="button" onClick={() => setShowChat(false)} className="w-full btn-secondary">
                      Cancel
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedDetail;
