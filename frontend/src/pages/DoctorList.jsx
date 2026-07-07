import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Search, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DoctorList() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [specialization, setSpecialization] = useState("");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get('http://localhost:8000/doctors', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        setDoctors(res.data);
        setFilteredDoctors(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [token]);

  useEffect(() => {
    let result = doctors;
    if (searchQuery) {
      result = result.filter(doc => doc.full_name && doc.full_name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (specialization) {
      result = result.filter(doc => doc.specialization && doc.specialization.toLowerCase().includes(specialization.toLowerCase()));
    }
    setFilteredDoctors(result);
  }, [searchQuery, specialization, doctors]);

  if (loading) return <div className="text-center p-10 text-gray-500">Loading doctors...</div>;

  const uniqueSpecializations = [...new Set(doctors.map(d => d.specialization).filter(Boolean))];

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Our Medical Experts</h2>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search doctor by name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none w-full sm:w-64"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <select 
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none appearance-none w-full sm:w-48 bg-white"
            >
              <option value="">All Specialties</option>
              {uniqueSpecializations.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map((doc) => (
          <div key={doc.id} className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="w-16 h-16 bg-blue-100 text-primary rounded-full flex items-center justify-center text-2xl font-bold mb-4">
                {doc.full_name.charAt(0)}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-1">Dr. {doc.full_name}</h3>
              <p className="text-primary font-medium mb-3">{doc.specialization || 'General Physician'}</p>
              
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Experience</span>
                  <span className="font-semibold">{doc.experience ? `${doc.experience} Years` : 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Consultation Fee</span>
                  <span className="font-semibold text-green-600">${doc.consultation_fee || 50}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Status</span>
                  <span className={`font-semibold ${doc.availability_status ? 'text-green-600' : 'text-red-500'}`}>
                    {doc.availability_status ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
              
              <button 
                onClick={() => navigate('/appointments', { state: { doctorId: doc.id } })}
                className="w-full bg-primary/10 text-primary hover:bg-primary hover:text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Book Appointment
              </button>
            </div>
          </div>
        ))}
        {filteredDoctors.length === 0 && (
          <div className="col-span-full text-center p-10 bg-white rounded-xl shadow-sm border border-gray-100">
            <p className="text-gray-500">No doctors found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
