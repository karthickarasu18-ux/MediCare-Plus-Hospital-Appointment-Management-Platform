import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { AlertTriangle, Clock, MapPin, Search } from 'lucide-react';

export default function EmergencyRequests() {
  const { token } = useContext(AuthContext);
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmergencies();
    const interval = setInterval(fetchEmergencies, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const fetchEmergencies = async () => {
    try {
      const res = await axios.get('http://localhost:8000/final/emergency', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmergencies(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto mt-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <AlertTriangle className="text-red-500 w-8 h-8" /> Emergency SOS Monitor
          </h2>
          <p className="text-gray-500 mt-1">Live feed of active patient emergency requests.</p>
        </div>
      </div>

      {loading && emergencies.length === 0 ? (
        <div className="text-center py-20 text-gray-500">Connecting to SOS feed...</div>
      ) : emergencies.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={32} className="text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-700 mb-2">No Active Emergencies</h3>
          <p className="text-gray-500">All is quiet. The hospital is operating normally.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2 font-bold mb-6">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            {emergencies.length} Active Emergency Alerts
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {emergencies.map(em => (
              <div key={em.id} className="bg-white rounded-xl shadow-md border-l-4 border-l-red-500 p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wide">
                  {em.priority} Priority
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">SOS Alert #{em.id}</h3>
                <p className="text-gray-700 font-medium text-lg mb-4">{em.nature_of_emergency}</p>
                
                <div className="space-y-2 text-sm text-gray-600">
                  <p className="flex items-center gap-2"><MapPin size={16} className="text-gray-400"/> {em.location}</p>
                  <p className="flex items-center gap-2"><Clock size={16} className="text-gray-400"/> {new Date(em.created_at).toLocaleString()}</p>
                  <p className="flex items-center gap-2 font-bold mt-2 pt-2 border-t text-gray-800"><Search size={16} className="text-gray-400"/> Patient ID: {em.patient_id}</p>
                </div>
                
                <div className="mt-6 flex gap-3">
                  <button className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-2 rounded-lg transition-colors">Dispatch Ambulance</button>
                  <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded-lg transition-colors">Mark Resolved</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
