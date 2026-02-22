import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import notificationService from '../../services/notificationService';
import messageService from '../../services/messageService';
import {
  Menu, X, User, LogOut, LayoutDashboard, ShoppingBag, 
  Wheat, ClipboardList, MessageSquare, Bell, Package, Tag, Home
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifUnread, setNotifUnread] = useState(0);
  const [msgUnread, setMsgUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    
    const fetchCounts = async () => {
      try {
        const [notifRes, msgRes] = await Promise.all([
          notificationService.getUnread(),
          messageService.getUnread(),
        ]);
        setNotifUnread(notifRes.data.data?.unread_count || 0);
        setMsgUnread(msgRes.data.data?.unread_count || 0);
        
        const recentRes = await notificationService.getAll({ per_page: 5 });
        setNotifications(recentRes.data.data || []);
      } catch (err) {
        console.error('Failed to load counts');
      }
    };

    fetchCounts();
    const interval = setInterval(fetchCounts, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNotificationClick = async (n) => {
    try {
      await notificationService.markAsRead(n.id);
      setNotifications(prev => prev.map(notif => notif.id === n.id ? { ...notif, is_read: 1 } : notif));
      setNotifUnread(prev => Math.max(0, prev - 1));
      setNotifOpen(false);

      // Smart navigation based on type
      if (n.type === 'message') {
        navigate('/messages');
      } else if (n.link) {
        navigate(n.link);
      }
    } catch (err) {
      console.error('Failed to mark as read');
    }
  };

  const isActive = (path) => location.pathname === path;
  const isSeller = user && (user.role === 'pastoralist' || user.role === 'admin');
  const isFeedSeller = user && user.role === 'feed_seller';
  const isBuyer = user && user.role === 'buyer';

  const getNavLinks = () => {
    if (isSeller) {
      return (
        <>
          <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
            <LayoutDashboard size={16} /> Dashboard
          </Link>
          <Link to="/livestock" className={`nav-link ${isActive('/livestock') ? 'active' : ''}`}>
            <Package size={16} /> My Livestock
          </Link>
          <Link to="/my-listings" className={`nav-link ${isActive('/my-listings') ? 'active' : ''}`}>
            <Tag size={16} /> Listings
          </Link>
          <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`}>
            <ClipboardList size={16} /> Orders
          </Link>
        </>
      );
    }

    if (isFeedSeller) {
      return (
        <>
          <Link to="/feeds-dashboard" className={`nav-link ${isActive('/feeds-dashboard') ? 'active' : ''}`}>
            <LayoutDashboard size={16} /> Dashboard
          </Link>
          <Link to="/my-feeds" className={`nav-link ${isActive('/my-feeds') ? 'active' : ''}`}>
            <Package size={16} /> My Feeds
          </Link>
          <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`}>
            <ClipboardList size={16} /> Orders
          </Link>
        </>
      );
    }

    return (
      <>
        {isBuyer && (
          <Link to="/browse" className={`nav-link ${isActive('/browse') ? 'active' : ''}`}>
            <Home size={16} /> Home
          </Link>
        )}
        <Link to="/marketplace" className={`nav-link ${isActive('/marketplace') ? 'active' : ''}`}>
          <ShoppingBag size={16} /> Livestock
        </Link>
        <Link to="/feeds" className={`nav-link ${isActive('/feeds') ? 'active' : ''}`}>
          <Wheat size={16} /> Feeds
        </Link>
        {isBuyer && (
          <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`}>
            <ClipboardList size={16} /> Orders
          </Link>
        )}
      </>
    );
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16 items-center">
          <Link to={user ? '/' : '/'} className="flex items-center gap-2 font-bold text-xl text-primary-700">
            <span className="text-2xl">🐄</span>
            <span className="hidden sm:inline">PDP Kenya</span>
            {isSeller && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full ml-2">Livestock Seller</span>}
            {isFeedSeller && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full ml-2">Feed Seller</span>}
          </Link>
          
          <div className="hidden md:flex items-center gap-1">
            {getNavLinks()}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link to="/messages" className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
                  <MessageSquare size={20} />
                  {msgUnread > 0 && (
                    <span className="absolute top-1 right-1 w-5 h-5 bg-green-500 text-white text-xs rounded-full flex items-center justify-center">
                      {msgUnread > 9 ? '9+' : msgUnread}
                    </span>
                  )}
                </Link>

                <div className="relative">
                  <button onClick={() => setNotifOpen(!notifOpen)} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
                    <Bell size={20} />
                    {notifUnread > 0 && (
                      <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {notifUnread > 9 ? '9+' : notifUnread}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <>
                      <div className="fixed inset-0" onClick={() => setNotifOpen(false)} />
                      <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <h3 className="font-semibold text-gray-900">Notifications</h3>
                        </div>
                        {notifications.length === 0 ? (
                          <div className="px-4 py-8 text-center text-gray-400 text-sm">No notifications</div>
                        ) : (
                          <div className="max-h-80 overflow-y-auto">
                            {notifications.map((n) => (
                              <div 
                                key={n.id} 
                                onClick={() => handleNotificationClick(n)}
                                className={`px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition ${!n.is_read ? 'bg-blue-50/50' : ''}`}
                              >
                                <p className="font-medium text-gray-900">{n.title}</p>
                                <p className="text-gray-500 text-xs">{n.message}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div className="relative">
                  <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition">
                    <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-sm font-bold">
                      {user.name?.charAt(0)?.toUpperCase()}
                    </div>
                  </button>
                  {profileOpen && (
                    <>
                      <div className="fixed inset-0" onClick={() => setProfileOpen(false)} />
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <p className="text-sm font-semibold">{user.name}</p>
                          <p className="text-xs text-gray-400 capitalize">{user.role.replace('_', ' ')}</p>
                        </div>
                        <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                          <User size={16} /> Profile
                        </Link>
                        <hr className="my-1" />
                        <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full">
                          <LogOut size={16} /> Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900">Login</Link>
                <Link to="/register" className="btn-primary text-sm !py-2">Register</Link>
              </>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
          {user ? getNavLinks() : (
            <>
              <Link to="/marketplace" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-gray-700">Browse</Link>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-gray-700">Login</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-primary-600">Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
