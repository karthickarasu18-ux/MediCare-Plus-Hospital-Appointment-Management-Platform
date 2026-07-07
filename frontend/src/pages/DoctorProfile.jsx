import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function DoctorProfile() {
  const { token } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('http://localhost:8000/doctors/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
      setFormData(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || 'Failed to load profile');
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updateData = {
        full_name: formData.full_name,
        specialization: formData.specialization,
        qualification: formData.qualification,
        experience: formData.experience ? parseInt(formData.experience) : null,
        consultation_fee: formData.consultation_fee ? parseFloat(formData.consultation_fee) : null,
        availability_status: formData.availability_status
      };
      const res = await axios.put('http://localhost:8000/doctors/me', updateData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
      setIsEditing(false);
      setMessage('Profile updated successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to update profile');
    }
  };

  if (error) return <div className="text-center p-10 text-red-500">Error: {error}</div>;
  if (!profile) return <div className="text-center p-10 text-gray-500">Loading profile...</div>;

  return (
    <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100 max-w-3xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Doctor Profile</h2>
        {!isEditing && (
          <button onClick={() => setIsEditing(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors">
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className={`p-3 rounded-lg mb-4 text-sm ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message}
        </div>
      )}

      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" name="full_name" value={formData.full_name || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
              <input type="text" name="specialization" value={formData.specialization || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
              <input type="text" name="qualification" value={formData.qualification || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Experience (Years)</label>
              <input type="number" name="experience" value={formData.experience || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee ($)</label>
              <input type="number" step="0.01" name="consultation_fee" value={formData.consultation_fee || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div className="flex items-center mt-6">
              <input type="checkbox" name="availability_status" checked={formData.availability_status || false} onChange={handleChange} className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded" />
              <label className="ml-2 block text-sm font-medium text-gray-700">Currently Available</label>
            </div>
          </div>
          <div className="flex gap-4 mt-6">
            <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-600">Save Changes</button>
            <button type="button" onClick={() => { setIsEditing(false); setFormData(profile); }} className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-200">Cancel</button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-4">
          <div>
            <p className="text-sm text-gray-500 font-medium">Full Name</p>
            <p className="text-gray-800 font-semibold text-lg">Dr. {profile.full_name || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Specialization</p>
            <p className="text-gray-800 font-semibold text-lg">{profile.specialization || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Qualification</p>
            <p className="text-gray-800 font-semibold">{profile.qualification || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Experience</p>
            <p className="text-gray-800 font-semibold">{profile.experience ? `${profile.experience} Years` : 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Consultation Fee</p>
            <p className="text-green-600 font-bold text-lg">${profile.consultation_fee || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Status</p>
            <p className={`font-semibold ${profile.availability_status ? 'text-green-600' : 'text-red-500'}`}>
              {profile.availability_status ? 'Available for booking' : 'Currently Unavailable'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
