import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Footer = () => {
  const { user } = useAuth();

  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <h3 className="text-white text-lg font-bold flex items-center gap-2 mb-3">
              🐄 PDP Kenya
            </h3>
            <p className="text-sm leading-relaxed max-w-md">
              Empowering pastoralist communities in Kenya's ASAL regions
              with a digital marketplace for livestock and animal feeds.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Marketplace</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/marketplace" className="hover:text-white transition">Livestock Market</Link></li>
              <li><Link to="/feeds" className="hover:text-white transition">Animal Feeds</Link></li>
              {!user && (
                <li><Link to="/register" className="hover:text-white transition">Create Buyer Account</Link></li>
              )}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Partners</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/seller-login" className="text-green-400 hover:text-green-300 font-medium transition">Want to become a seller?</Link></li>
              <li><span className="hover:text-white transition cursor-pointer">Partner with Us</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Help Center</span></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Pastoralist Digital Platform. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
