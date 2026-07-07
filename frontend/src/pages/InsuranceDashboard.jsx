import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, FileText, CheckCircle, AlertCircle, Clock } from 'lucide-react';

export default function InsuranceDashboard() {
  const { token } = useContext(AuthContext);
  const [insurance, setInsurance] = useState(null);
  const [claims, setClaims] = useState([]);
  const [bills, setBills] = useState([]);
  
  const [providerName, setProviderName] = useState('');
  const [policyNumber, setPolicyNumber] = useState('');
  
  const [claimBillId, setClaimBillId] = useState('');
  const [claimAmount, setClaimAmount] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [insRes, claimsRes, billsRes] = await Promise.all([
        axios.get('http://localhost:8000/insurance/me', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:8000/insurance/claims/me', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:8000/billing/patient', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      if (insRes.data.length > 0) {
        setInsurance(insRes.data[0]); // Just pick the first one for simplicity
      }
      setClaims(claimsRes.data);
      setBills(billsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddInsurance = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      await axios.post('http://localhost:8000/insurance/', {
        provider_name: providerName,
        policy_number: policyNumber
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Insurance added successfully. It is now pending verification.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add insurance');
    }
    setLoading(false);
  };

  const handleFileClaim = async (e) => {
    e.preventDefault();
    if (!claimBillId) return setError('Please select a bill to claim against.');
    setLoading(true);
    setMessage('');
    setError('');
    try {
      await axios.post('http://localhost:8000/insurance/claims', {
        insurance_id: insurance.id,
        bill_id: parseInt(claimBillId),
        claim_amount: parseFloat(claimAmount)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Claim filed successfully.');
      setClaimBillId('');
      setClaimAmount('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to file claim');
    }
    setLoading(false);
  };

  const getStatusBadge = (status) => {
    if (status === 'VERIFIED' || status === 'APPROVED') return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-md">VERIFIED</span>;
    if (status === 'REJECTED') return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-md">REJECTED</span>;
    return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-md">PENDING</span>;
  };

  return (
    <div className="max-w-5xl mx-auto mt-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <ShieldCheck className="text-blue-500" size={32} />
          Insurance Management
        </h2>
        <p className="text-gray-500 mt-2">Link your insurance and manage claims.</p>
      </div>

      {message && <div className="p-4 mb-6 bg-green-50 text-green-700 rounded-lg flex items-center gap-2"><CheckCircle size={20}/> {message}</div>}
      {error && <div className="p-4 mb-6 bg-red-50 text-red-700 rounded-lg flex items-center gap-2"><AlertCircle size={20}/> {error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Insurance Policy Section */}
        <div>
          {!insurance ? (
            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Link Insurance Policy</h3>
              <form onSubmit={handleAddInsurance} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Provider Name</label>
                  <input type="text" required value={providerName} onChange={e => setProviderName(e.target.value)} className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" placeholder="e.g. BlueCross, Cigna" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Policy Number</label>
                  <input type="text" required value={policyNumber} onChange={e => setPolicyNumber(e.target.value)} className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" />
                </div>
                <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors">
                  {loading ? 'Adding...' : 'Add Insurance'}
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl shadow-lg p-6 text-white relative overflow-hidden">
              <ShieldCheck className="absolute -right-4 -bottom-4 text-blue-400 opacity-30" size={120} />
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-sm text-blue-100 uppercase tracking-wider font-semibold">Current Insurance</h3>
                    <p className="text-2xl font-bold">{insurance.provider_name}</p>
                  </div>
                  {getStatusBadge(insurance.status)}
                </div>
                <div className="mb-2">
                  <p className="text-xs text-blue-200 uppercase tracking-wider">Policy Number</p>
                  <p className="font-mono text-lg">{insurance.policy_number}</p>
                </div>
                <p className="text-xs text-blue-100 mt-4">Linked on: {new Date(insurance.created_at).toLocaleDateString()}</p>
              </div>
            </div>
          )}
        </div>

        {/* File Claim Section */}
        <div>
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-4">
              <FileText size={20} className="text-blue-500"/> File a Claim
            </h3>
            {(!insurance || insurance.status !== 'VERIFIED') ? (
              <div className="p-4 bg-yellow-50 text-yellow-800 rounded-lg text-sm flex items-center gap-2">
                <Clock size={16} /> You must have a verified insurance policy to file a claim.
              </div>
            ) : (
              <form onSubmit={handleFileClaim} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Bill</label>
                  <select required value={claimBillId} onChange={e => setClaimBillId(e.target.value)} className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50">
                    <option value="">-- Choose a Bill --</option>
                    {bills.map(b => (
                      <option key={b.id} value={b.id}>Bill #{b.id} - ${b.amount} ({b.description}) - {b.status}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Claim Amount ($)</label>
                  <input type="number" step="0.01" required value={claimAmount} onChange={e => setClaimAmount(e.target.value)} className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" />
                </div>
                <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors">
                  {loading ? 'Filing...' : 'Submit Claim'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Claims History */}
      <h3 className="text-2xl font-bold text-gray-800 mt-12 mb-4">Claims History</h3>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {claims.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No claims filed yet.</div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm">
                <th className="p-4 font-semibold">Claim ID</th>
                <th className="p-4 font-semibold">Bill ID</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {claims.map((claim, index) => (
                <tr key={claim.id} className={index !== claims.length - 1 ? 'border-b border-gray-100' : ''}>
                  <td className="p-4 font-bold text-gray-800">#{claim.id}</td>
                  <td className="p-4 text-blue-600 font-medium">#{claim.bill_id}</td>
                  <td className="p-4 font-bold">${claim.claim_amount}</td>
                  <td className="p-4">{getStatusBadge(claim.status)}</td>
                  <td className="p-4 text-sm text-gray-500">{new Date(claim.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
