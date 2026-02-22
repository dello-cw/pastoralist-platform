import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Wheat, Search, MapPin, Shield, Truck, Star, ArrowRight, Home } from 'lucide-react';

const features = [
  {
    icon: ShoppingBag,
    title: 'Browse Livestock',
    desc: 'Cattle, goats, sheep, camels from verified pastoralists',
    color: 'bg-green-100 text-green-600',
    to: '/marketplace',
  },
  {
    icon: Wheat,
    title: 'Buy Animal Feeds',
    desc: 'Hay, pellets, supplements at fair prices',
    color: 'bg-amber-100 text-amber-600',
    to: '/feeds',
  },
  {
    icon: Shield,
    title: 'Verified Sellers',
    desc: 'All sellers are verified and rated by buyers',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: Truck,
    title: 'Direct Pickup',
    desc: 'Arrange pickup directly with seller',
    color: 'bg-purple-100 text-purple-600',
  },
];

const topCategories = [
  { name: 'Cattle', emoji: '🐄', count: '1,200+ listings' },
  { name: 'Goats', emoji: '🐐', count: '800+ listings' },
  { name: 'Sheep', emoji: '🐑', count: '600+ listings' },
  { name: 'Camels', emoji: '🐫', count: '300+ listings' },
  { name: 'Hay & Fodder', emoji: '🌾', count: '500+ listings' },
  { name: 'Supplements', emoji: '🥜', count: '200+ listings' },
];

const testimonials = [
  { name: 'John Kamau', role: 'Dairy Farmer', text: 'Found quality Boran cattle at great prices. Direct contact with sellers made it easy.' },
  { name: 'Grace Muthoni', role: 'Feed Supplier', text: 'I buy hay in bulk from Turkana sellers. PDP has simplified everything.' },
];

const BuyerHome = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-green-700 via-green-600 to-emerald-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-1.5 rounded-full text-sm mb-6">
              <ShoppingBag size={16} /> Buyer Account
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Buy Quality Livestock & Feeds
              <span className="block text-amber-300">Direct from Pastoralists</span>
            </h1>
            <p className="text-lg md:text-xl text-green-100 mb-8 leading-relaxed">
              Skip the middlemen. Browse verified listings, negotiate prices, and arrange pickup directly with sellers across Kenya's ASAL regions.
            </p>
            
            {/* Search Bar */}
            <div className="bg-white rounded-2xl p-2 shadow-2xl max-w-xl">
              <div className="flex gap-2">
                <div className="flex-1 flex items-center px-4 bg-gray-50 rounded-xl">
                  <Search size={20} className="text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search cattle, goats, hay..."
                    className="w-full bg-transparent px-3 py-3 outline-none text-gray-800"
                  />
                </div>
                <Link to="/marketplace" className="btn-primary !rounded-xl flex items-center gap-2">
                  Search <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="flex gap-8 mt-8 text-green-100 text-sm">
              <div>
                <span className="text-2xl font-bold text-white block">2,500+</span>
                Livestock Listed
              </div>
              <div>
                <span className="text-2xl font-bold text-white block">500+</span>
                Verified Sellers
              </div>
              <div>
                <span className="text-2xl font-bold text-white block">25</span>
                Counties Covered
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Browse Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
            Browse by Category
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {topCategories.map((cat) => (
              <Link 
                key={cat.name}
                to={cat.name.includes('Hay') || cat.name.includes('Supplement') ? '/feeds' : '/marketplace'}
                className="bg-white rounded-xl p-6 text-center hover:shadow-lg transition group"
              >
                <span className="text-4xl mb-3 block group-hover:scale-110 transition">{cat.emoji}</span>
                <h3 className="font-semibold text-gray-900">{cat.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{cat.count}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-12 text-center">
            How Buying Works
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '1', title: 'Browse', desc: 'Search livestock or feeds by location, price, or type' },
              { step: '2', title: 'Connect', desc: 'Contact seller directly via chat or phone' },
              { step: '3', title: 'Negotiate', desc: 'Make offers and agree on price' },
              { step: '4', title: 'Pickup', desc: 'Arrange pickup and complete payment' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
            Why Buy on PDP?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <Link 
                key={f.title} 
                to={f.to || '#'}
                className="bg-white rounded-xl p-6 hover:shadow-lg transition"
              >
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon size={28} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
            What Buyers Say
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-1 mb-4">
                  {[1,2,3,4,5].map(i => <Star key={i} size={16} className="text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-gray-700 mb-4">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-gray-900">{t.name}</p>
                  <p className="text-sm text-gray-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA - NO SELLER REGISTRATION HERE */}
      <section className="py-16 bg-green-700 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Buy?
          </h2>
          <p className="text-green-100 text-lg mb-8">
            Browse thousands of listings from verified pastoralists across Kenya.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/marketplace" className="bg-white text-green-700 px-8 py-4 rounded-xl text-lg font-bold hover:bg-gray-100 transition">
              Browse Livestock
            </Link>
            <Link to="/feeds" className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-white/10 transition">
              Browse Feeds
            </Link>
          </div>
          {/* Note for potential sellers */}
          <p className="mt-6 text-green-200 text-sm">
            Have livestock to sell?{' '}
            <Link to="/" className="underline hover:no-underline">
              Go to homepage and select "I Want to Sell"
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default BuyerHome;
