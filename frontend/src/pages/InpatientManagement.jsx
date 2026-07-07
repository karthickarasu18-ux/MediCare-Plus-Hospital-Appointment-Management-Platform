import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { BedDouble, CheckCircle, Clock, FilePlus2, XCircle } from 'lucide-react';

export default function InpatientManagement() {
  const { token, user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('beds');
  
  const [wards, setWards] = useState([]);
  const [beds, setBeds] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [selectedAdmission, setSelectedAdmission] = useState(null);

  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    reason: ''
  });
  const [dischargeSummary, setDischargeSummary] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'beds') {
        const [wardsRes, bedsRes] = await Promise.all([
          axios.get('http://localhost:8000/inpatient/wards', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('http://localhost:8000/inpatient/beds', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        setWards(wardsRes.data);
        setBeds(bedsRes.data);
      } else {
        const admRes = await axios.get('http://localhost:8000/inpatient/admissions', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAdmissions(admRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8000/inpatient/admissions', {
        patient_id: parseInt(formData.patient_id),
        bed_id: selectedBed.id,
        doctor_id: parseInt(formData.doctor_id),
        reason: formData.reason
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowAdmitModal(false);
      fetchData();
    } catch (err) {
      alert("Failed to admit patient. Please verify the IDs.");
      console.error(err);
    }
  };

  const handleDischarge = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:8000/inpatient/admissions/${selectedAdmission.id}/discharge`, {
        summary: dischargeSummary
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowDischargeModal(false);
      fetchData();
    } catch (err) {
      alert("Failed to discharge patient.");
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Inpatient Management</h2>
          <p className="text-gray-500 mt-1">Manage hospital beds, wards, and patient admissions</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden mb-6">
        <div className="flex border-b border-gray-200">
          <button
            className={`flex-1 py-4 text-center font-medium ${activeTab === 'beds' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-500 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('beds')}
          >
            <BedDouble className="w-5 h-5 mx-auto mb-1" />
            Wards & Beds
          </button>
          <button
            className={`flex-1 py-4 text-center font-medium ${activeTab === 'admissions' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-500 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('admissions')}
          >
            <Clock className="w-5 h-5 mx-auto mb-1" />
            Admission History
          </button>
        </div>

        <div className="p-6 min-h-[400px]">
          {loading ? (
            <div className="text-center text-gray-500 py-10">Loading data...</div>
          ) : activeTab === 'beds' ? (
            <div>
              {wards.length === 0 ? (
                <div className="text-center text-gray-500 py-10">No wards configured in the system.</div>
              ) : (
                wards.map(ward => (
                  <div key={ward.id} className="mb-8">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b">{ward.name} <span className="text-sm font-normal text-gray-500 ml-2">({ward.ward_type})</span></h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {beds.filter(b => b.ward_id === ward.id).map(bed => (
                        <div key={bed.id} className={`border rounded-lg p-4 text-center transition-all ${bed.status === 'Available' ? 'bg-green-50 border-green-200 hover:border-green-400' : 'bg-red-50 border-red-200'}`}>
                          <BedDouble className={`w-8 h-8 mx-auto mb-2 ${bed.status === 'Available' ? 'text-green-600' : 'text-red-500'}`} />
                          <div className="font-bold text-gray-700">{bed.bed_number}</div>
                          <div className="text-xs mt-1 font-medium px-2 py-1 rounded-full inline-block bg-white shadow-sm">
                            {bed.status}
                          </div>
                          {bed.status === 'Available' && user?.role !== 'PATIENT' && (
                            <button
                              onClick={() => { setSelectedBed(bed); setShowAdmitModal(true); }}
                              className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white text-xs py-1.5 rounded"
                            >
                              Admit Patient
                            </button>
                          )}
                          {bed.status === 'Occupied' && (
                            <div className="mt-3 text-xs text-gray-600 truncate">
                              Patient ID: {bed.current_patient_id}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 border-b">
                      <th className="p-3">ID</th>
                      <th className="p-3">Patient ID</th>
                      <th className="p-3">Bed ID</th>
                      <th className="p-3">Doctor ID</th>
                      <th className="p-3">Admission Date</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admissions.map(adm => (
                      <tr key={adm.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-medium text-gray-900">#{adm.id}</td>
                        <td className="p-3">{adm.patient_id}</td>
                        <td className="p-3">{adm.bed_id}</td>
                        <td className="p-3">{adm.doctor_id}</td>
                        <td className="p-3">{new Date(adm.admission_date).toLocaleDateString()}</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${adm.status === 'Admitted' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                            {adm.status}
                          </span>
                        </td>
                        <td className="p-3">
                          {adm.status === 'Admitted' && user?.role !== 'PATIENT' ? (
                            <button
                              onClick={() => { setSelectedAdmission(adm); setShowDischargeModal(true); }}
                              className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                              Discharge
                            </button>
                          ) : (
                            <span className="text-gray-400 text-sm">Completed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {admissions.length === 0 && (
                      <tr>
                        <td colSpan="7" className="p-6 text-center text-gray-500">No admissions found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Admit Modal */}
      {showAdmitModal && selectedBed && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Admit Patient to {selectedBed.bed_number}</h3>
              <button onClick={() => setShowAdmitModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAdmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient ID</label>
                  <input type="number" required value={formData.patient_id} onChange={e => setFormData({...formData, patient_id: e.target.value})} className="w-full border p-2 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Doctor ID (Attending)</label>
                  <input type="number" required value={formData.doctor_id} onChange={e => setFormData({...formData, doctor_id: e.target.value})} className="w-full border p-2 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Admission</label>
                  <textarea required value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full border p-2 rounded-lg" rows="3"></textarea>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAdmitModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2" /> Confirm Admission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discharge Modal */}
      {showDischargeModal && selectedAdmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Discharge Patient</h3>
              <button onClick={() => setShowDischargeModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleDischarge}>
              <div className="space-y-4">
                <p className="text-sm text-gray-600">You are about to discharge patient ID {selectedAdmission.patient_id} from bed {selectedAdmission.bed_id}.</p>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discharge Summary</label>
                  <textarea required value={dischargeSummary} onChange={e => setDischargeSummary(e.target.value)} className="w-full border p-2 rounded-lg" rows="4" placeholder="Treatment provided, condition upon discharge, medication instructions..."></textarea>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setShowDischargeModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                  Process Discharge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
