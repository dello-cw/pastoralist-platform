import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import livestockService from '../services/livestockService';
import { SPECIES } from '../utils/constants';
import { capitalize } from '../utils/formatters';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const AddAnimal = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    species: '', breed: '', tag_number: '', gender: 'male',
    age: '', weight: '', health_status: 'healthy', color: '', notes: '',
  });
  const update = (f, v) => setForm({ ...form, [f]: v });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await livestockService.create(form);
      toast.success('Animal added!');
      navigate('/livestock');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <ArrowLeft size={16} /> Back
      </button>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Animal</h1>
      <p className="text-gray-500 mb-8">Register a new animal to your herd</p>

      <form onSubmit={handleSubmit} className="card p-8 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Species *</label>
            <select value={form.species} onChange={(e) => update('species', e.target.value)} className="input-field" required>
              <option value="">Select</option>
              {SPECIES.map((s) => <option key={s} value={s}>{capitalize(s)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Breed *</label>
            <input type="text" placeholder="e.g. Boran" value={form.breed}
              onChange={(e) => update('breed', e.target.value)} className="input-field" required />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Gender *</label>
            <select value={form.gender} onChange={(e) => update('gender', e.target.value)} className="input-field">
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tag Number</label>
            <input type="text" placeholder="e.g. TRK-001" value={form.tag_number}
              onChange={(e) => update('tag_number', e.target.value)} className="input-field" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Age</label>
            <input type="text" placeholder="e.g. 3 years" value={form.age}
              onChange={(e) => update('age', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Weight (kg)</label>
            <input type="number" placeholder="e.g. 350" value={form.weight}
              onChange={(e) => update('weight', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Color</label>
            <input type="text" placeholder="e.g. Brown" value={form.color}
              onChange={(e) => update('color', e.target.value)} className="input-field" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Health Status</label>
          <select value={form.health_status} onChange={(e) => update('health_status', e.target.value)} className="input-field">
            <option value="healthy">Healthy</option>
            <option value="sick">Sick</option>
            <option value="recovering">Recovering</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
          <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)}
            className="input-field" rows="3" placeholder="Any additional details..." />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Adding...' : 'Add Animal'}
        </button>
      </form>
    </div>
  );
};

export default AddAnimal;
