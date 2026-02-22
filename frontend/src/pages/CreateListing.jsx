import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import listingService from '../services/listingService';
import livestockService from '../services/livestockService';
import { COUNTIES } from '../utils/constants';
import { ArrowLeft, Upload, X, Image as ImageIcon, Beef, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const CreateListing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefillData = location.state;
  
  const [loading, setLoading] = useState(false);
  const [livestock, setLivestock] = useState([]);
  const [images, setImages] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);
  
  const isFromLivestock = prefillData?.fromLivestock && prefillData?.animal;
  
  const [form, setForm] = useState({
    title: '', description: '', price: '', negotiable: 0,
    county: user?.county || '', location: '',
    livestock_id: isFromLivestock ? prefillData.animal.id : '',
    breed: isFromLivestock ? prefillData.animal.breed : '',
    age: isFromLivestock ? prefillData.animal.age : '',
    weight: isFromLivestock ? prefillData.animal.weight : '',
    gender: isFromLivestock ? prefillData.animal.gender : 'male',
  });

  useEffect(() => {
    if (user?.role === 'pastoralist' || user?.role === 'admin') {
      livestockService.getAll({ per_page: 50 })
        .then(res => setLivestock(res.data.data || []))
        .catch(() => {});
    }
  }, [user]);

  // Pre-fill image
  useEffect(() => {
    if (isFromLivestock && prefillData.animal.photo) {
      setImagePreview([`http://localhost/pastoralist-platform/backend/${prefillData.animal.photo}`]);
    }
  }, [isFromLivestock, prefillData]);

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
    if (!form.title) return toast.error('Title is required');
    if (!form.price) return toast.error('Price is required');

    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        if (form[key]) formData.append(key, form[key]);
      });
      formData.append('category', 'livestock');
      images.forEach((img, idx) => formData.append(`photos[${idx}]`, img));

      const res = await listingService.create(formData);
      toast.success('Livestock listing created!');
      navigate(`/listing/${res.data.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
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
        <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center">
          <Beef size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">List Livestock</h1>
          <p className="text-gray-500 text-sm">Sell cattle, goats, sheep, camels</p>
        </div>
      </div>

      {isFromLivestock && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <CheckCircle size={20} className="text-green-600 mt-0.5" />
          <div>
            <p className="text-sm text-green-800 font-medium">Animal details pre-filled</p>
            <p className="text-xs text-green-600">Linked to your herd records. Will be removed automatically when sold.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-8 space-y-6">
        {/* Livestock Selection */}
        {!isFromLivestock && livestock.length > 0 && (
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Link Registered Animal (Optional)</label>
            <select 
              value={form.livestock_id} 
              onChange={(e) => {
                const selected = livestock.find(a => a.id == e.target.value);
                if (selected) {
                  update('livestock_id', selected.id);
                  update('breed', selected.breed);
                  update('age', selected.age);
                  update('weight', selected.weight);
                  update('gender', selected.gender);
                }
              }}
              className="input-field"
            >
              <option value="">Select from your herd...</option>
              {livestock.map((a) => (
                <option key={a.id} value={a.id}>{a.tag_number || a.breed} - {a.species} ({a.gender})</option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Breed</label>
            <input type="text" placeholder="e.g. Boran" value={form.breed} onChange={(e) => update('breed', e.target.value)} className="input-field" required={!isFromLivestock} readOnly={isFromLivestock} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Gender</label>
            <select value={form.gender} onChange={(e) => update('gender', e.target.value)} className="input-field" disabled={isFromLivestock}>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Age</label>
            <input type="text" placeholder="e.g. 3 years" value={form.age} onChange={(e) => update('age', e.target.value)} className="input-field" readOnly={isFromLivestock} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Weight (kg)</label>
            <input type="number" placeholder="e.g. 350" value={form.weight} onChange={(e) => update('weight', e.target.value)} className="input-field" readOnly={isFromLivestock} />
          </div>
        </div>

        <hr />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Listing Title *</label>
          <input type="text" placeholder="e.g. Healthy Boran Bull" value={form.title} onChange={(e) => update('title', e.target.value)} className="input-field" required />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
          <textarea value={form.description} onChange={(e) => update('description', e.target.value)} className="input-field" rows="4" required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Price (KES) *</label>
            <input type="number" placeholder="e.g. 85000" value={form.price} onChange={(e) => update('price', e.target.value)} className="input-field" required min="1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Negotiable?</label>
            <select value={form.negotiable} onChange={(e) => update('negotiable', parseInt(e.target.value))} className="input-field">
              <option value={0}>Fixed Price</option>
              <option value={1}>Negotiable</option>
            </select>
          </div>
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
          <label className="block text-sm font-medium text-gray-700 mb-2">Photos (up to 5)</label>
          {imagePreview.length > 0 && (
            <div className="grid grid-cols-5 gap-3 mb-4">
              {imagePreview.map((preview, idx) => (
                <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border">
                  <img src={preview} className="w-full h-full object-cover" />
                  {!isFromLivestock && <button type="button" onClick={() => removeImage(idx)} className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"><X size={12} /></button>}
                </div>
              ))}
            </div>
          )}
          {images.length < 5 && !isFromLivestock && (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-primary-500 hover:bg-primary-50">
              <Upload size={24} className="text-gray-400 mb-2" />
              <span className="text-sm text-gray-500">Upload Photos</span>
              <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageChange} />
            </label>
          )}
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
          {loading ? 'Publishing...' : <><ImageIcon size={18} /> Publish Listing</>}
        </button>
      </form>
    </div>
  );
};

export default CreateListing;
