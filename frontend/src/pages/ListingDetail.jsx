import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import listingService from '../services/listingService';
import orderService from '../services/orderService';
import chatService from '../services/chatService';
import { formatPrice, formatDate, capitalize, timeAgo } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { MapPin, User, Phone, Star, Eye, Tag, Calendar, MessageSquare, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const ListingDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerMsg, setOfferMsg] = useState('');
  const [chatMsg, setChatMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showOffer, setShowOffer] = useState(false);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      const res = await listingService.getOne(id);
      setListing(res.data.data);
      setOfferPrice(res.data.data.price);
    } catch {
      toast.error('Listing not found');
      navigate('/marketplace');
    } finally {
      setLoading(false);
    }
  };

  const handleMakeOffer = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      await orderService.create({
        item_id: listing.id, type: 'livestock',
        offered_price: parseFloat(offerPrice),
        message: offerMsg,
      });
      toast.success('Offer sent! Seller has been notified.');
      setShowOffer(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send offer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChatWithSeller = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!chatMsg.trim()) return toast.error('Please enter a message');

    setSubmitting(true);
    try {
      await chatService.initiate({
        item_id: listing.id, type: 'livestock',
        message: chatMsg,
      });
      toast.success('Message sent to seller!');
      setShowChat(false);
      // Navigate to messages page
      navigate('/messages');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  const getFirstImage = (photos) => {
    if (!photos) return null;
    try {
      const parsed = JSON.parse(photos);
      return parsed[0] || null;
    } catch {
      return photos;
    }
  };

  const getAllImages = (photos) => {
    if (!photos) return [];
    try {
      return JSON.parse(photos) || [];
    } catch {
      return [photos];
    }
  };

  if (loading) return <LoadingSpinner text="Loading listing..." />;
  if (!listing) return null;

  const isOwner = user && user.id == listing.seller_id;
  const firstImage = getFirstImage(listing.photos);
  const allImages = getAllImages(listing.photos);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Back button */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <ArrowLeft size={16} /> Back to listings
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left - Images & Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Image */}
          <div className="card overflow-hidden">
            <div className="h-72 md:h-96 bg-gray-100 flex items-center justify-center relative">
              {firstImage ? (
                <img 
                  src={`http://localhost/pastoralist-platform/backend/${firstImage}`}
                  alt={listing.title} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-8xl">{listing.category === 'livestock' ? '🐄' : '🌾'}</span>
              )}
            </div>
            
            {/* Thumbnail Gallery */}
            {allImages.length > 1 && (
              <div className="flex gap-2 p-4 overflow-x-auto">
                {allImages.map((img, idx) => (
                  <div key={idx} className="w-20 h-20 rounded-lg overflow-hidden border-2 border-gray-200 flex-shrink-0">
                    <img 
                      src={`http://localhost/pastoralist-platform/backend/${img}`}
                      alt="" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details Card */}
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`badge ${listing.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {capitalize(listing.status)}
                  </span>
                  <span className="badge bg-gray-100 text-gray-700">
                    <Tag size={12} className="mr-1" /> {capitalize(listing.category)}
                  </span>
                  {listing.negotiable == 1 && (
                    <span className="badge bg-accent-100 text-accent-800">Negotiable</span>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{listing.title}</h1>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary-700">{formatPrice(listing.price)}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
              <span className="flex items-center gap-1"><MapPin size={14} /> {listing.county}{listing.location && `, ${listing.location}`}</span>
              <span className="flex items-center gap-1"><Calendar size={14} /> {formatDate(listing.created_at)}</span>
              <span className="flex items-center gap-1"><Eye size={14} /> {listing.views_count} views</span>
            </div>

            <hr className="mb-6" />

            <h2 className="text-lg font-semibold text-gray-900 mb-3">Description</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{listing.description}</p>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Seller Card */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Seller</h3>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-lg font-bold">
                {listing.seller_name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{listing.seller_name}</p>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <MapPin size={12} /> {listing.seller_county}
                </div>
              </div>
            </div>
            {listing.seller_rating > 0 && (
              <div className="flex items-center gap-1 mb-4 text-sm">
                <Star size={14} className="text-accent-500 fill-accent-500" />
                <span className="font-medium">{parseFloat(listing.seller_rating).toFixed(1)}</span>
                <span className="text-gray-400">rating</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <Phone size={14} /> {listing.seller_phone}
            </div>
          </div>

          {/* Action Buttons */}
          {!isOwner && listing.status === 'active' && (
            <div className="card p-6 space-y-3">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Interested?</h3>

              {/* Chat with Seller Button */}
              {!showChat && !showOffer && (
                <>
                  <button 
                    onClick={() => user ? setShowChat(true) : navigate('/login')}
                    className="w-full btn-secondary flex items-center justify-center gap-2"
                  >
                    <MessageSquare size={18} /> Chat with Seller
                  </button>
                  
                  <button 
                    onClick={() => user ? setShowOffer(true) : navigate('/login')}
                    className="w-full btn-primary flex items-center justify-center gap-2"
                  >
                    <Tag size={18} /> Make an Offer
                  </button>
                  
                  <a 
                    href={`tel:${listing.seller_phone}`}
                    className="w-full btn-secondary flex items-center justify-center gap-2 !bg-green-50 !text-green-700 !border-green-200 hover:!bg-green-100"
                  >
                    <Phone size={18} /> Call Seller
                  </a>
                </>
              )}

              {/* Chat Form */}
              {showChat && (
                <form onSubmit={handleChatWithSeller} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message to Seller</label>
                    <textarea 
                      value={chatMsg} 
                      onChange={(e) => setChatMsg(e.target.value)}
                      className="input-field" 
                      rows="4" 
                      placeholder={`Hi, I'm interested in your ${listing.title}. Is it still available?`}
                      required 
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary w-full flex items-center justify-center gap-2">
                    <MessageSquare size={16} /> {submitting ? 'Sending...' : 'Send Message'}
                  </button>
                  <button type="button" onClick={() => setShowChat(false)} className="btn-secondary w-full">
                    Cancel
                  </button>
                </form>
              )}

              {/* Offer Form */}
              {showOffer && (
                <form onSubmit={handleMakeOffer} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Offer (KES)</label>
                    <input 
                      type="number" 
                      value={offerPrice} 
                      onChange={(e) => setOfferPrice(e.target.value)}
                      className="input-field" 
                      required 
                      min="1" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message (optional)</label>
                    <textarea 
                      value={offerMsg} 
                      onChange={(e) => setOfferMsg(e.target.value)}
                      className="input-field" 
                      rows="3" 
                      placeholder="I am interested in..." 
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Sending...' : 'Send Offer'}
                  </button>
                  <button type="button" onClick={() => setShowOffer(false)} className="btn-secondary w-full">
                    Cancel
                  </button>
                </form>
              )}
            </div>
          )}

          {isOwner && (
            <div className="card p-6 space-y-3">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Manage</h3>
              <Link to={`/listings/edit/${listing.id}`} className="btn-secondary w-full block text-center">
                Edit Listing
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListingDetail;
