import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function PatientProfile() {
  const { token } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState('');
  
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('http://localhost:8000/patients/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
      setFormData(res.data);
      
      const contactsRes = await axios.get('http://localhost:8000/emergency-contacts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmergencyContacts(contactsRes.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || 'Failed to load profile');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updateData = {
        full_name: formData.full_name,
        gender: formData.gender,
        age: formData.age ? parseInt(formData.age) : null,
        blood_group: formData.blood_group,
        phone: formData.phone,
        address: formData.address,
      };
      const res = await axios.put('http://localhost:8000/patients/me', updateData, {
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

  const handleAddContact = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8000/emergency-contacts', newContact, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewContact({ name: '', phone: '', relation: '' });
      fetchProfile(); // Refresh contacts
    } catch (err) {
      console.error('Failed to add contact:', err);
    }
  };

  if (error) return <div className="text-center p-10 text-red-500">Error: {error}</div>;
  if (!profile) return <div className="text-center p-10 text-gray-500">Loading profile...</div>;

  return (
    <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100 max-w-3xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input type="text" name="phone" value={formData.phone || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
              <input type="number" name="age" value={formData.age || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select name="gender" value={formData.gender || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
              <select name="blood_group" value={formData.blood_group || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea name="address" value={formData.address || ''} onChange={handleChange} rows="3" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"></textarea>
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
            <p className="text-gray-800 font-semibold text-lg">{profile.full_name || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Phone</p>
            <p className="text-gray-800 font-semibold text-lg">{profile.phone || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Age</p>
            <p className="text-gray-800 font-semibold text-lg">{profile.age ? `${profile.age} years` : 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Gender</p>
            <p className="text-gray-800 font-semibold text-lg">{profile.gender || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Blood Group</p>
            <p className="text-red-500 font-bold text-lg">{profile.blood_group || 'N/A'}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500 font-medium">Address</p>
            <p className="text-gray-800 font-semibold">{profile.address || 'N/A'}</p>
          </div>
        </div>
      )}

      {/* Emergency Contacts Section */}
      <div className="mt-12 border-t border-gray-100 pt-8">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Emergency Contacts</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {emergencyContacts.map(contact => (
            <div key={contact.id} className="bg-red-50/50 border border-red-100 rounded-lg p-4 flex justify-between items-center">
              <div>
                <p className="font-bold text-red-700">{contact.name}</p>
                <p className="text-sm text-red-600">{contact.relation}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800">{contact.phone}</p>
              </div>
            </div>
          ))}
          {emergencyContacts.length === 0 && (
            <div className="col-span-2 p-4 text-center text-gray-500 bg-gray-50 rounded-lg">
              No emergency contacts added yet.
            </div>
          )}
        </div>

        <form onSubmit={handleAddContact} className="bg-gray-50 rounded-lg p-6 border border-gray-100">
          <h4 className="font-semibold text-gray-700 mb-4">Add New Emergency Contact</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input type="text" required value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Relation</label>
              <input type="text" required value={newContact.relation} onChange={e => setNewContact({...newContact, relation: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. Spouse" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input type="text" required value={newContact.phone} onChange={e => setNewContact({...newContact, phone: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
          </div>
          <button type="submit" className="mt-4 bg-red-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-red-600 transition-colors">
            Add Contact
          </button>
        </form>
      </div>
    </div>
  );
}
