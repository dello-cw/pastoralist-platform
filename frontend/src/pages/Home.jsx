import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Users, TrendingUp, Shield, ArrowRight } from 'lucide-react';

const features = [
  { icon: Users, title: 'Direct Trade', desc: 'Connect directly with pastoralists' },
  { icon: Shield, title: 'Verified', desc: 'All sellers are verified and rated' },
  { icon: TrendingUp, title: 'Fair Prices', desc: 'No middlemen, better prices for all' },
  { icon: ShoppingBag, title: 'Wide Variety', desc: 'Cattle, goats, sheep, feeds & more' },
];

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Pastoralist Digital Platform
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-4">
              Kenya's Livestock & Feeds Marketplace
            </p>
            <p className="text-lg text-primary-200 mb-10 max-w-2xl mx-auto">
              Buy quality livestock and animal feeds directly from pastoralists across Kenya's ASAL regions.
            </p>
            
            <div className="flex flex-wrap gap-4 justify-center">
              {user ? (
                <Link to="/marketplace" className="bg-white text-primary-700 px-8 py-4 rounded-xl text-lg font-bold hover:bg-gray-100 transition shadow-lg flex items-center gap-2">
                  <ShoppingBag size={20} /> Browse Marketplace
                </Link>
              ) : (
                <Link to="/register" className="bg-white text-primary-700 px-8 py-4 rounded-xl text-lg font-bold hover:bg-gray-100 transition shadow-lg flex items-center gap-2">
                  Create Buyer Account <ArrowRight size={20} />
                </Link>
              )}
            </div>
            
            {!user && (
              <p className="mt-6 text-primary-200 text-sm">
                Already have an account? <Link to="/login" className="text-white underline hover:no-underline">Login here</Link>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((f, idx) => (
              <div key={idx} className="text-center p-6 bg-gray-50 rounded-2xl hover:shadow-md transition">
                <div className="w-14 h-14 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <f.icon size={28} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gray-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Start Buying Today</h2>
          <p className="text-gray-400 mb-8">Join thousands of buyers purchasing quality livestock.</p>
          <Link to="/register" className="bg-primary-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-primary-700 transition">
            Register as Buyer
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
