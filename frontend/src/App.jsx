import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import SellerLogin from './pages/SellerLogin';
import NotFound from './pages/NotFound';

// Public Browse Pages
import Marketplace from './pages/Marketplace';
import ListingDetail from './pages/ListingDetail';
import Feeds from './pages/Feeds';
import FeedDetail from './pages/FeedDetail';

// Buyer Pages (Dashboard/Profile)
import BuyerHome from './pages/BuyerHome';

// Seller Pages
import SellerDashboard from './pages/SellerDashboard';
import FeedsDashboard from './pages/FeedsDashboard';
import Livestock from './pages/Livestock';
import AddAnimal from './pages/AddAnimal';
import CreateListing from './pages/CreateListing';
import CreateFeedListing from './pages/CreateFeedListing';
import MyListings from './pages/MyListings';

// Shared Pages
import Orders from './pages/Orders';
import Messages from './pages/Messages';
import Profile from './pages/Profile';

const RoleBasedHome = () => {
  const { user } = useAuth();
  if (!user) return <Home />;
  if (user.role === 'buyer') return <BuyerHome />;
  if (user.role === 'pastoralist') return <SellerDashboard />;
  if (user.role === 'feed_seller') return <FeedsDashboard />;
  if (user.role === 'admin') return <SellerDashboard />;
  return <Home />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-gray-50">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes - Accessible to everyone */}
              <Route path="/" element={<RoleBasedHome />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/seller-login" element={<SellerLogin />} />
              
              {/* Public Marketplace - No login required */}
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/feeds" element={<Feeds />} />
              <Route path="/feeds/:id" element={<FeedDetail />} />

              {/* Buyer Protected Routes */}
              <Route path="/browse" element={<ProtectedRoute roles={['buyer']}><BuyerHome /></ProtectedRoute>} />

              {/* Livestock Seller Routes */}
              <Route path="/dashboard" element={<ProtectedRoute roles={['pastoralist', 'admin']}><SellerDashboard /></ProtectedRoute>} />
              <Route path="/livestock" element={<ProtectedRoute roles={['pastoralist', 'admin']}><Livestock /></ProtectedRoute>} />
              <Route path="/livestock/add" element={<ProtectedRoute roles={['pastoralist', 'admin']}><AddAnimal /></ProtectedRoute>} />
              <Route path="/listings/create" element={<ProtectedRoute roles={['pastoralist', 'admin']}><CreateListing /></ProtectedRoute>} />
              <Route path="/my-listings" element={<ProtectedRoute roles={['pastoralist', 'admin']}><MyListings /></ProtectedRoute>} />

              {/* Feed Seller Routes */}
              <Route path="/feeds-dashboard" element={<ProtectedRoute roles={['feed_seller', 'admin']}><FeedsDashboard /></ProtectedRoute>} />
              <Route path="/feeds/create" element={<ProtectedRoute roles={['feed_seller', 'admin']}><CreateFeedListing /></ProtectedRoute>} />
              <Route path="/my-feeds" element={<ProtectedRoute roles={['feed_seller', 'admin']}><MyListings /></ProtectedRoute>} />

              {/* Shared Protected Routes */}
              <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
              <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
          <Toaster position="top-right" />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
