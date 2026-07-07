import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { UserSearch, FileText, Pill, PlusCircle, CheckCircle, FlaskConical, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import QuickEmergencyAccess from '../components/QuickEmergencyAccess';

export default function ManageRecords() {
  const { token } = useContext(AuthContext);
  const location = useLocation();
  const [patients, setPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState(location.state?.preSelectPatientId || '');
  const [activeTab, setActiveTab] = useState('record');
  
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [recordData, setRecordData] = useState({ diagnosis: '', treatment: '' });
  const [testData, setTestData] = useState({ test_name: '' });
  const [prescriptionData, setPrescriptionData] = useState({
    medicine_name: '', dosage: '', frequency: '', duration: '', notes: ''
  });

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
      console.error('Error fetching patients:', err);
      setErrorMsg('Failed to fetch patient list.');
    }
  };

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) return setErrorMsg('Please select a patient first.');
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    
    try {
      await axios.post('http://localhost:8000/clinical/records', {
        patient_id: parseInt(selectedPatientId),
        ...recordData
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMsg('Medical record added successfully!');
      setRecordData({ diagnosis: '', treatment: '' });
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Failed to add medical record.');
    }
    setLoading(false);
  };

  const handlePrescriptionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) return setErrorMsg('Please select a patient first.');
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    
    try {
      await axios.post('http://localhost:8000/clinical/prescriptions', {
        patient_id: parseInt(selectedPatientId),
        ...prescriptionData
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMsg('Prescription added successfully!');
      setPrescriptionData({ medicine_name: '', dosage: '', frequency: '', duration: '', notes: '' });
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Failed to add prescription.');
    }
    setLoading(false);
  };

  const handleTestSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) return setErrorMsg('Please select a patient first.');
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    
    try {
      await axios.post('http://localhost:8000/clinical/tests', {
        patient_id: parseInt(selectedPatientId),
        ...testData
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMsg('Lab test requested successfully!');
      setTestData({ test_name: '' });
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Failed to request lab test.');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">Manage Clinical Records</h2>
      </div>

      <QuickEmergencyAccess />

      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 mb-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <UserSearch size={20} className="text-blue-500" /> Patient Selection
        </h3>
        
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search patient by name to filter..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-full bg-gray-50"
            />
          </div>
          
          <select 
            value={selectedPatientId} 
            onChange={(e) => setSelectedPatientId(e.target.value)} 
            className="w-full md:w-1/2 px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
          >
            <option value="">-- Select a Patient --</option>
            {patients.filter(p => p.full_name.toLowerCase().includes(searchQuery.toLowerCase())).map(p => (
              <option key={p.id} value={p.id}>ID: #{p.id} - {p.full_name} (Phone: {p.phone || 'N/A'})</option>
            ))}
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg">
          {errorMsg}
        </div>
      )}
      
      {successMsg && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg flex items-center gap-2">
          <CheckCircle size={20} /> {successMsg}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('record')}
            className={`flex-1 py-4 text-center font-medium transition-colors flex items-center justify-center gap-2 ${activeTab === 'record' ? 'bg-primary/5 text-primary border-b-2 border-primary' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <FileText size={20} /> Add Medical Record
          </button>
          <button
            onClick={() => setActiveTab('prescription')}
            className={`flex-1 py-4 text-center font-medium transition-colors flex items-center justify-center gap-2 ${activeTab === 'prescription' ? 'bg-primary/5 text-primary border-b-2 border-primary' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Pill size={20} /> Write Prescription
          </button>
          <button
            onClick={() => setActiveTab('test')}
            className={`flex-1 py-4 text-center font-medium transition-colors flex items-center justify-center gap-2 ${activeTab === 'test' ? 'bg-primary/5 text-primary border-b-2 border-primary' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <FlaskConical size={20} /> Request Lab Test
          </button>
        </div>
        
        <div className="p-6">
          {activeTab === 'record' && (
            <form onSubmit={handleRecordSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                <input 
                  type="text" 
                  required
                  value={recordData.diagnosis}
                  onChange={e => setRecordData({...recordData, diagnosis: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
                  placeholder="e.g. Acute Bronchitis"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Plan</label>
                <textarea 
                  required
                  rows="4"
                  value={recordData.treatment}
                  onChange={e => setRecordData({...recordData, treatment: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
                  placeholder="Describe the treatment plan..."
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-primary hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Medical Record'}
              </button>
            </form>
          )}

          {activeTab === 'prescription' && (
            <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Name</label>
                <input 
                  type="text" 
                  required
                  value={prescriptionData.medicine_name}
                  onChange={e => setPrescriptionData({...prescriptionData, medicine_name: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
                  placeholder="e.g. Amoxicillin 500mg"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                  <input 
                    type="text" 
                    required
                    value={prescriptionData.dosage}
                    onChange={e => setPrescriptionData({...prescriptionData, dosage: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
                    placeholder="e.g. 1 Tablet"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                  <input 
                    type="text" 
                    required
                    value={prescriptionData.frequency}
                    onChange={e => setPrescriptionData({...prescriptionData, frequency: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
                    placeholder="e.g. Twice a day"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                <input 
                  type="text" 
                  required
                  value={prescriptionData.duration}
                  onChange={e => setPrescriptionData({...prescriptionData, duration: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
                  placeholder="e.g. 7 days"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes (Optional)</label>
                <textarea 
                  rows="2"
                  value={prescriptionData.notes}
                  onChange={e => setPrescriptionData({...prescriptionData, notes: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
                  placeholder="Take after meals..."
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-primary hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Add Prescription'}
              </button>
            </form>
          )}

          {activeTab === 'test' && (
            <form onSubmit={handleTestSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Test Name</label>
                <input 
                  type="text" 
                  required
                  value={testData.test_name}
                  onChange={e => setTestData({...testData, test_name: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
                  placeholder="e.g. Complete Blood Count (CBC)"
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-primary hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Requesting...' : 'Request Lab Test'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
