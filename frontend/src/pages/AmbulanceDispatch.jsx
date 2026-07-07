import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Truck, MapPin, Plus } from 'lucide-react';

export default function AmbulanceDispatch() {
  const { token, role } = useContext(AuthContext);
  const [ambulances, setAmbulances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ vehicle_number: '', driver_name: '' });

  useEffect(() => {
    fetchAmbulances();
  }, []);

  const fetchAmbulances = async () => {
    try {
      const res = await axios.get('http://localhost:8000/ambulances', { headers: { Authorization: `Bearer ${token}` } });
      setAmbulances(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleUpdateStatus = async (id, status, location) => {
    const newLocation = prompt("Enter new location (or leave blank to keep current):", location);
    try {
      await axios.put(`http://localhost:8000/ambulances/${id}/status?status=${status}&location=${newLocation || location}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAmbulances();
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8000/ambulances', formData, { headers: { Authorization: `Bearer ${token}` } });
      setShowModal(false);
      fetchAmbulances();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Ambulance & Dispatch</h2>
          <p className="text-gray-500 mt-1">Manage hospital fleet and track live dispatch status.</p>
        </div>
        {role === 'ADMIN' && (
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors">
            <Plus size={18} /> Add Ambulance
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ambulances.map(amb => (
          <div key={amb.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-full ${amb.status === 'Available' ? 'bg-green-50 text-green-600' : amb.status === 'Dispatched' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'}`}>
                <Truck size={24} />
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${amb.status === 'Available' ? 'bg-green-100 text-green-700' : amb.status === 'Dispatched' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                {amb.status}
              </span>
            </div>
            
            <h3 className="text-xl font-bold text-gray-800 mb-1">{amb.vehicle_number}</h3>
            <p className="text-gray-500 text-sm mb-4">Driver: <span className="font-semibold text-gray-700">{amb.driver_name}</span></p>
            
            <div className="mt-auto pt-4 border-t border-gray-50 mb-4">
              <p className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin size={16} className="text-primary" /> {amb.current_location}
              </p>
            </div>
            
            {['ADMIN', 'DOCTOR'].includes(role) && (
              <div className="grid grid-cols-2 gap-2 mt-auto">
                {amb.status !== 'Available' && (
                  <button onClick={() => handleUpdateStatus(amb.id, 'Available', 'Hospital Parking')} className="bg-green-50 text-green-600 py-1.5 rounded-lg text-sm font-medium hover:bg-green-100">
                    Set Available
                  </button>
                )}
                {amb.status !== 'Dispatched' && (
                  <button onClick={() => handleUpdateStatus(amb.id, 'Dispatched', amb.current_location)} className="bg-orange-50 text-orange-600 py-1.5 rounded-lg text-sm font-medium hover:bg-orange-100">
                    Dispatch
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        {ambulances.length === 0 && !loading && (
          <div className="col-span-full p-8 text-center text-gray-500 bg-white rounded-xl border border-gray-100">No ambulances registered.</div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Add Ambulance</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Number</label>
                <input type="text" required value={formData.vehicle_number} onChange={e => setFormData({...formData, vehicle_number: e.target.value})} className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. AMB-003" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Driver Name</label>
                <input type="text" required value={formData.driver_name} onChange={e => setFormData({...formData, driver_name: e.target.value})} className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex gap-3 mt-6">
                <button type="submit" className="flex-1 bg-primary text-white py-2 rounded-lg font-medium hover:bg-blue-600">Save</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
