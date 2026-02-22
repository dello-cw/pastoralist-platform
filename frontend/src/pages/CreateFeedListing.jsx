import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import feedService from '../services/feedService';
import { COUNTIES, FEED_TYPES } from '../utils/constants';
import { ArrowLeft, Upload, X, Package, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const CreateFeedListing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);
  
  const [form, setForm] = useState({
    feed_type: '', brand: '', quantity: '', unit: 'kg', price_per_unit: '',
    description: '', county: user?.county || '', location: '',
  });

  const update = (field, value) => setForm({ ...form, [field]: value });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    setImages([...images, ...files]);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(prev => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
    setImagePreview(imagePreview.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.feed_type) return toast.error('Feed type required');
    if (!form.price_per_unit) return toast.error('Price required');

    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        if (form[key]) formData.append(key, form[key]);
      });
      images.forEach((img, idx) => formData.append(`photos[${idx}]`, img));

      const res = await feedService.create(formData);
      toast.success('Feed product listed!');
      navigate(`/feeds/${res.data.data.id}`);
    } catch (err) {
      toast.error('Failed to list product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
          <Package size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">List Animal Feed</h1>
          <p className="text-gray-500 text-sm">Sell hay, supplements, pellets</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-8 space-y-6 border-amber-100">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Feed Type *</label>
            <select value={form.feed_type} onChange={(e) => update('feed_type', e.target.value)} className="input-field" required>
              <option value="">Select type...</option>
              {FEED_TYPES.map(type => (
                <option key={type} value={type}>{type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Brand (Optional)</label>
            <input type="text" placeholder="e.g. Unga Feeds" value={form.brand} onChange={(e) => update('brand', e.target.value)} className="input-field" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Quantity *</label>
            <input type="number" placeholder="500" value={form.quantity} onChange={(e) => update('quantity', e.target.value)} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit *</label>
            <select value={form.unit} onChange={(e) => update('unit', e.target.value)} className="input-field">
              <option value="kg">kg</option>
              <option value="bale">Bale</option>
              <option value="bag">Bag</option>
              <option value="ton">Ton</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Price per Unit *</label>
            <input type="number" placeholder="KES" value={form.price_per_unit} onChange={(e) => update('price_per_unit', e.target.value)} className="input-field" required />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
          <textarea value={form.description} onChange={(e) => update('description', e.target.value)} className="input-field" rows="4" required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">County *</label>
            <select value={form.county} onChange={(e) => update('county', e.target.value)} className="input-field" required>
              <option value="">Select county</option>
              {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Town / Location</label>
            <input type="text" placeholder="e.g. Lodwar" value={form.location} onChange={(e) => update('location', e.target.value)} className="input-field" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Photos</label>
          {imagePreview.length > 0 && (
            <div className="grid grid-cols-5 gap-3 mb-4">
              {imagePreview.map((preview, idx) => (
                <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border">
                  <img src={preview} className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImage(idx)} className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"><X size={12} /></button>
                </div>
              ))}
            </div>
          )}
          {images.length < 5 && (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-amber-300 rounded-xl cursor-pointer hover:bg-amber-50">
              <Upload size={24} className="text-amber-400 mb-2" />
              <span className="text-sm text-gray-500">Upload Photos</span>
              <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageChange} />
            </label>
          )}
        </div>

        <button type="submit" disabled={loading} className="w-full bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition flex items-center justify-center gap-2">
          {loading ? 'Publishing...' : <><Check size={18} /> Publish Feed</>}
        </button>
      </form>
    </div>
  );
};

export default CreateFeedListing;
