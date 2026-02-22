import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Store, Wheat, ArrowRight, LogIn } from 'lucide-react';

const SellerLogin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Smart Redirect Logic
  useEffect(() => {
    if (user) {
      if (user.role === 'pastoralist') navigate('/dashboard');
      else if (user.role === 'feed_seller') navigate('/feeds-dashboard');
      else if (user.role === 'admin') navigate('/dashboard');
      else navigate('/browse'); // Buyers shouldn't be here, send to home
    }
  }, [user, navigate]);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Seller Portal</h1>
        <p className="text-gray-500 mb-12 max-w-lg mx-auto">
          Join thousands of pastoralists and feed suppliers growing their business on PDP Kenya.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Livestock Seller */}
          <Link 
            to="/register" 
            state={{ type: 'pastoralist' }}
            className="group bg-white border border-gray-200 p-8 rounded-2xl hover:border-green-500 hover:shadow-xl transition text-left relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
              <Store size={100} className="text-green-600" />
            </div>
            <div className="w-14 h-14 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <Store size={28} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Sell Livestock</h2>
            <p className="text-sm text-gray-500 mb-6">For pastoralists selling cattle, goats, sheep, camels.</p>
            <span className="inline-flex items-center gap-2 text-green-600 font-semibold group-hover:gap-3 transition">
              Register <ArrowRight size={18} />
            </span>
          </Link>

          {/* Feed Seller */}
          <Link 
            to="/register" 
            state={{ type: 'feed_seller' }}
            className="group bg-white border border-gray-200 p-8 rounded-2xl hover:border-amber-500 hover:shadow-xl transition text-left relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
              <Wheat size={100} className="text-amber-600" />
            </div>
            <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <Wheat size={28} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Sell Feeds</h2>
            <p className="text-sm text-gray-500 mb-6">For suppliers of hay, pellets, supplements.</p>
            <span className="inline-flex items-center gap-2 text-amber-600 font-semibold group-hover:gap-3 transition">
              Register <ArrowRight size={18} />
            </span>
          </Link>
        </div>

        <div className="mt-12">
          <p className="text-gray-500 mb-4">Already have a seller account?</p>
          <Link to="/login" className="inline-flex items-center gap-2 bg-gray-900 text-white px-8 py-3 rounded-lg font-bold hover:bg-gray-800 transition">
            <LogIn size={18} /> Login to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SellerLogin;
