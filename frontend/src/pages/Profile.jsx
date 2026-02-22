import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import { COUNTIES } from '../utils/constants';
import { capitalize, formatDate } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { User, MapPin, Phone, Mail, Calendar, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await userService.getProfile();
      setProfile(res.data.data);
      setForm(res.data.data);
    } catch {} finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userService.updateProfile({ name: form.name, email: form.email, county: form.county, location: form.location });
      toast.success('Profile updated!');
      setEditing(false);
      refreshUser();
      fetchProfile();
    } catch (err) { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!profile) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

      <div className="card p-8">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-20 h-20 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-3xl font-bold">
            {profile.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{profile.name}</h2>
            <p className="text-gray-500 capitalize">{profile.role}</p>
            <p className="text-xs text-gray-400 mt-1">Member since {formatDate(profile.created_at)}</p>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <input type="text" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">County</label>
                <select value={form.county || ''} onChange={(e) => setForm({ ...form, county: e.target.value })} className="input-field">
                  {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
                <input type="text" value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                <Save size={16} /> {saving ? 'Saving...' : 'Save'}
              </button>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-gray-700">
              <Phone size={18} className="text-gray-400" /> {profile.phone}
            </div>
            {profile.email && (
              <div className="flex items-center gap-3 text-gray-700">
                <Mail size={18} className="text-gray-400" /> {profile.email}
              </div>
            )}
            <div className="flex items-center gap-3 text-gray-700">
              <MapPin size={18} className="text-gray-400" /> {profile.county}{profile.location && `, ${profile.location}`}
            </div>
            <button onClick={() => setEditing(true)} className="btn-secondary mt-4">Edit Profile</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
