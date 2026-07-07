import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { UserSearch, Receipt, PlusCircle, CheckCircle } from 'lucide-react';

export default function ManageBills() {
  const { token } = useContext(AuthContext);
  const [patients, setPatients] = useState([]);
  const [bills, setBills] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [billData, setBillData] = useState({ amount: '', description: '' });

  useEffect(() => {
    fetchPatients();
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const res = await axios.get('http://localhost:8000/billing/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBills(res.data);
    } catch (err) {
      console.error('Error fetching bills:', err);
    }
  };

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

  const handleBillSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) return setErrorMsg('Please select a patient first.');
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    
    try {
      await axios.post('http://localhost:8000/billing/', {
        patient_id: parseInt(selectedPatientId),
        amount: parseFloat(billData.amount),
        description: billData.description
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMsg('Bill generated successfully!');
      setBillData({ amount: '', description: '' });
      fetchBills();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Failed to generate bill.');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          <Receipt className="text-primary" size={32} />
          Generate Patient Bill
        </h2>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Patient</label>
        <div className="relative">
          <UserSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <select 
            value={selectedPatientId} 
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
          >
            <option value="">-- Choose a patient --</option>
            {patients.map(p => (
              <option key={p.id} value={p.id}>
                Patient #{p.id} - {p.full_name || 'No Name'}
              </option>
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

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
           <PlusCircle size={20} className="text-gray-500" /> New Bill Details
        </h3>
        <form onSubmit={handleBillSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
            <input 
              type="number" 
              step="0.01"
              min="0"
              required
              value={billData.amount}
              onChange={e => setBillData({...billData, amount: e.target.value})}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input 
              type="text"
              required
              value={billData.description}
              onChange={e => setBillData({...billData, description: e.target.value})}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary transition-all"
              placeholder="e.g. Consultation Fee"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50 mt-4"
          >
            {loading ? 'Generating...' : 'Generate Bill'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden p-6 mt-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
           <Receipt size={20} className="text-gray-500" /> Transaction History
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-100">
                <th className="p-4 font-semibold">Bill ID</th>
                <th className="p-4 font-semibold">Patient ID</th>
                <th className="p-4 font-semibold">Description</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {bills.length === 0 ? (
                <tr><td colSpan="6" className="p-4 text-center text-gray-500">No transactions found.</td></tr>
              ) : (
                bills.map(bill => (
                  <tr key={bill.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="p-4 text-gray-800 font-bold">#{bill.id}</td>
                    <td className="p-4 text-gray-600">Patient #{bill.patient_id}</td>
                    <td className="p-4 text-gray-800">{bill.description}</td>
                    <td className="p-4 font-bold text-green-600">Rs. {bill.amount.toFixed(2)}</td>
                    <td className="p-4">
                      {bill.status === 'PAID' ? (
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-md">PAID</span>
                      ) : (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-md">UNPAID</span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-gray-500">{new Date(bill.created_at).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
