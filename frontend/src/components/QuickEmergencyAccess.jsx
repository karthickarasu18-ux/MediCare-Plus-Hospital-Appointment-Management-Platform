import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Phone, Search, AlertCircle, HeartPulse } from 'lucide-react';

export default function QuickEmergencyAccess() {
  const { token } = useContext(AuthContext);
  const [searchId, setSearchId] = useState('');
  const [contacts, setContacts] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchId) return;
    
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`http://localhost:8000/emergency-contacts/patient/${searchId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContacts(res.data);
      if (res.data.length === 0) {
        setError('No emergency contacts found for this patient.');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to fetch emergency contacts.');
      setContacts(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-red-50 border-2 border-red-200 rounded-xl shadow-sm p-6 mb-8 relative overflow-hidden">
      <div className="absolute -right-4 -top-4 text-red-100 opacity-50 pointer-events-none">
        <HeartPulse size={120} />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="text-red-500" size={24} />
          <h3 className="text-xl font-bold text-red-900">Quick Emergency Access</h3>
        </div>
        
        <p className="text-red-700 mb-4 text-sm">
          Instantly retrieve Next-of-Kin emergency contact information for any patient during critical situations.
        </p>

        <form onSubmit={handleSearch} className="flex gap-3 mb-6 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-red-400" size={18} />
            <input 
              type="number" 
              required
              min="1"
              value={searchId}
              onChange={e => setSearchId(e.target.value)}
              placeholder="Enter Patient ID"
              className="w-full pl-10 pr-4 py-2 border border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400 bg-white"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? 'Searching...' : 'Access Now'}
          </button>
        </form>

        {error && (
          <div className="bg-white/50 text-red-700 p-3 rounded-lg text-sm border border-red-200 mb-4 inline-block">
            {error}
          </div>
        )}

        {contacts && contacts.length > 0 && (
          <div className="bg-white rounded-lg border border-red-200 p-1">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-red-50 text-red-800 text-sm">
                  <th className="p-3 font-semibold rounded-tl-lg">Contact Name</th>
                  <th className="p-3 font-semibold">Relationship</th>
                  <th className="p-3 font-semibold rounded-tr-lg">Phone Number</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact, index) => (
                  <tr key={contact.id} className={index !== contacts.length - 1 ? "border-b border-gray-100" : ""}>
                    <td className="p-3 font-bold text-gray-800">{contact.name}</td>
                    <td className="p-3 text-gray-600">
                      <span className="bg-gray-100 px-2 py-1 rounded-md text-xs">{contact.relation}</span>
                    </td>
                    <td className="p-3">
                      <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-red-600 hover:text-red-800 font-bold bg-red-50 px-3 py-2 rounded-lg w-fit transition-colors border border-red-100">
                        <Phone size={16} />
                        {contact.phone}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
