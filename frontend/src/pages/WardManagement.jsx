import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { BedDouble, Users, Plus } from 'lucide-react';

export default function WardManagement() {
  const { token, role } = useContext(AuthContext);
  const [wards, setWards] = useState([]);
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWards();
    fetchBeds();
  }, []);

  const fetchWards = async () => {
    try {
      const res = await axios.get('http://localhost:8000/wards', { headers: { Authorization: `Bearer ${token}` } });
      setWards(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchBeds = async () => {
    try {
      const res = await axios.get('http://localhost:8000/beds', { headers: { Authorization: `Bearer ${token}` } });
      setBeds(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const getBedsForWard = (wardId) => beds.filter(b => b.ward_id === wardId);

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Bed & Ward Management</h2>
          <p className="text-gray-500 mt-1">Real-time tracking of inpatient bed availability.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {wards.map(ward => {
          const wardBeds = getBedsForWard(ward.id);
          const available = wardBeds.filter(b => b.status === 'Available').length;
          
          return (
            <div key={ward.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <BedDouble className="text-primary" /> {ward.name}
                  </h3>
                  <p className="text-gray-500 text-sm mt-1">{ward.ward_type} • Capacity: {ward.capacity}</p>
                </div>
                <div className="bg-blue-50 px-4 py-2 rounded-lg text-center">
                  <p className="text-xs text-primary font-bold uppercase tracking-wider">Available</p>
                  <p className="text-2xl font-bold text-primary">{available} / {wardBeds.length}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {wardBeds.map(bed => (
                  <div 
                    key={bed.id} 
                    className={`aspect-square rounded-lg flex flex-col items-center justify-center border-2 transition-all cursor-pointer hover:shadow-md
                      ${bed.status === 'Available' ? 'border-green-100 bg-green-50 text-green-700' : 'border-red-100 bg-red-50 text-red-600'}
                    `}
                  >
                    <BedDouble size={20} className="mb-1 opacity-70" />
                    <span className="text-xs font-bold">{bed.bed_number}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
