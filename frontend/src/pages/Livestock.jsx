import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import livestockService from '../services/livestockService';
import { capitalize } from '../utils/formatters';
import { SPECIES } from '../utils/constants';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { Plus, Trash2, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const EMOJI = { cattle: '🐄', goat: '🐐', sheep: '🐑', camel: '🐫', donkey: '🫏', poultry: '🐔' };

const Livestock = () => {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => { fetchAnimals(); }, [filter]);

  const fetchAnimals = async () => {
    setLoading(true);
    try {
      const params = { per_page: 50 };
      if (filter) params.species = filter;
      const res = await livestockService.getAll(params);
      setAnimals(res.data.data || []);
    } catch {} finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this animal?')) return;
    try {
      await livestockService.delete(id);
      toast.success('Animal removed');
      setAnimals(animals.filter((a) => a.id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Livestock</h1>
        <Link to="/livestock/add" className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} /> Add Animal
        </Link>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setFilter('')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${!filter ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          All
        </button>
        {SPECIES.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${filter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {EMOJI[s] || ''} {capitalize(s)}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : animals.length === 0 ? (
        <EmptyState icon={Package} title="No animals registered" message="Start building your digital herd"
          action={<Link to="/livestock/add" className="btn-primary mt-3 text-sm">Add Animal</Link>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {animals.map((a) => (
            <div key={a.id} className="card p-5">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{EMOJI[a.species] || '🐾'}</span>
                <div>
                  <p className="font-semibold text-gray-900">{a.breed}</p>
                  <p className="text-xs text-gray-500">{a.tag_number || `#${a.id}`}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div><span className="text-gray-400">Species:</span> <span className="text-gray-700">{capitalize(a.species)}</span></div>
                <div><span className="text-gray-400">Gender:</span> <span className="text-gray-700">{capitalize(a.gender)}</span></div>
                <div><span className="text-gray-400">Age:</span> <span className="text-gray-700">{a.age || 'N/A'}</span></div>
                <div><span className="text-gray-400">Weight:</span> <span className="text-gray-700">{a.weight ? `${a.weight}kg` : 'N/A'}</span></div>
              </div>
              <div className="flex items-center justify-between">
                <span className={`badge ${a.health_status === 'healthy' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {capitalize(a.health_status)}
                </span>
                <button onClick={() => handleDelete(a.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Livestock;
