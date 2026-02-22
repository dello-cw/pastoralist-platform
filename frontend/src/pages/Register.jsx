import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';
import { Eye, EyeOff, UserPlus, Check, X, Store, ShoppingBag, Wheat } from 'lucide-react';
import { COUNTIES } from '../utils/constants';
import toast from 'react-hot-toast';

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Strict role handling
  const initialRole = location.state?.type || 'buyer';
  const [role, setRole] = useState(initialRole);
  
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', phone: '', email: '', password: '', confirmPassword: '',
    county: '', location: '',
  });

  const update = (field, value) => setForm({ ...form, [field]: value });
  const passwordsMatch = form.password === form.confirmPassword && form.password !== '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Full name required');
    if (!form.phone.trim()) return toast.error('Phone required');
    if (!passwordsMatch) return toast.error('Passwords do not match');

    setLoading(true);
    try {
      // FORCE correct role
      const submitData = { ...form, role }; 
      delete submitData.confirmPassword;
      
      console.log('Registering as:', role); // Debug log

      const res = await authService.register(submitData);
      const { token, user } = res.data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      toast.success(`Welcome, ${user.name}!`);
      
      // Strict redirect based on returned user role
      if (user.role === 'pastoralist') window.location.href = '/dashboard';
      else if (user.role === 'feed_seller') window.location.href = '/feeds-dashboard';
      else window.location.href = '/browse';
      
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = () => {
    if (role === 'pastoralist') return 'bg-green-100 text-green-700 border-green-200';
    if (role === 'feed_seller') return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-blue-100 text-blue-700 border-blue-200';
  };

  const getRoleIcon = () => {
    if (role === 'pastoralist') return <Store size={24} />;
    if (role === 'feed_seller') return <Wheat size={24} />;
    return <ShoppingBag size={24} />;
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${getRoleColor().split(' ')[0]} ${getRoleColor().split(' ')[1]}`}>
            {getRoleIcon()}
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
          <p className="text-gray-500 mt-2">Join the Pastoralist Digital Platform</p>
        </div>

        {/* Role Switcher - Visible only if not forcing buyer */}
        <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
          {[
            { id: 'buyer', label: 'Buyer', icon: ShoppingBag },
            { id: 'pastoralist', label: 'Livestock Seller', icon: Store },
            { id: 'feed_seller', label: 'Feeds Seller', icon: Wheat },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setRole(r.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition ${
                role === r.id ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <r.icon size={16} /> {r.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-4">
          <div className={`p-3 rounded-lg border text-sm flex items-center gap-2 ${getRoleColor()}`}>
            {getRoleIcon()}
            <span>Registering as <strong>{role === 'pastoralist' ? 'Livestock Seller' : role === 'feed_seller' ? 'Feeds Seller' : 'Buyer'}</strong></span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input type="text" value={form.name} onChange={(e) => update('name', e.target.value)} className="input-field" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
            <input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input-field" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">County *</label>
              <select value={form.county} onChange={(e) => update('county', e.target.value)} className="input-field" required>
                <option value="">Select</option>
                {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input type="text" value={form.location} onChange={(e) => update('location', e.target.value)} className="input-field" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={(e) => update('password', e.target.value)} className="input-field pr-8" required minLength={6} />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-2 top-2.5 text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm *</label>
              <input type="password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} 
                className={`input-field ${form.confirmPassword && !passwordsMatch ? 'border-red-300' : ''}`} required />
            </div>
          </div>

          <button type="submit" disabled={loading || !passwordsMatch} className={`w-full py-3 rounded-lg text-white font-semibold mt-2 ${role === 'feed_seller' ? 'bg-amber-600 hover:bg-amber-700' : role === 'pastoralist' ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
          
          <p className="text-center text-sm text-gray-500 pt-2">
            Already have an account? <Link to="/login" className="text-primary-600 font-semibold hover:underline">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
