import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Users, Search, Activity, Calendar } from 'lucide-react';

export default function PatientDirectory() {
  const { token, role } = useContext(AuthContext);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await axios.get('http://localhost:8000/patients/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPatients(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const filteredPatients = patients.filter(p => 
    p.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.id.toString().includes(searchTerm)
  );

  return (
    <div className="max-w-7xl mx-auto mt-6 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <Users className="text-primary w-8 h-8"/> Patient Directory
          </h2>
          <p className="text-gray-500 mt-1">Manage all registered patients in the system</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center bg-gray-50/50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text"
              placeholder="Search patients by name or ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
        </div>
        
        {loading ? (
          <div className="p-20 text-center text-gray-500">Loading patients...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
                  <th className="p-4 font-semibold">Patient ID</th>
                  <th className="p-4 font-semibold">Full Name</th>
                  <th className="p-4 font-semibold">Age</th>
                  <th className="p-4 font-semibold">Gender</th>
                  <th className="p-4 font-semibold">Blood Group</th>
                  <th className="p-4 font-semibold">Contact</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map(p => (
                  <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50/80 transition-colors">
                    <td className="p-4 text-gray-800 font-bold">#{p.id}</td>
                    <td className="p-4 text-gray-800 font-medium">{p.full_name || 'N/A'}</td>
                    <td className="p-4 text-gray-600">{p.age || 'N/A'}</td>
                    <td className="p-4 text-gray-600">{p.gender || 'N/A'}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-red-50 text-red-600 rounded-md text-xs font-bold border border-red-100">
                        {p.blood_group || 'N/A'}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">{p.phone || 'N/A'}</td>
                  </tr>
                ))}
                {filteredPatients.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-500">No patients found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
