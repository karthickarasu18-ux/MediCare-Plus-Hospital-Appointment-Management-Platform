import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, CheckCircle, XCircle } from 'lucide-react';

export default function ManageInsurance() {
  const { token } = useContext(AuthContext);
  const [pendingPolicies, setPendingPolicies] = useState([]);
  const [allClaims, setAllClaims] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [polRes, claimsRes] = await Promise.all([
        axios.get('http://localhost:8000/insurance/pending', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:8000/insurance/claims', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setPendingPolicies(polRes.data);
      setAllClaims(claimsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const verifyPolicy = async (id, status) => {
    setLoading(true);
    try {
      await axios.put(`http://localhost:8000/insurance/${id}/verify?status=${status}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      alert('Failed to verify policy');
    }
    setLoading(false);
  };

  const processClaim = async (id, status) => {
    setLoading(true);
    try {
      await axios.put(`http://localhost:8000/insurance/claims/${id}/process?status=${status}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      alert('Failed to process claim');
    }
    setLoading(false);
  };

  const getStatusBadge = (status) => {
    if (status === 'VERIFIED' || status === 'APPROVED') return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-md">{status}</span>;
    if (status === 'REJECTED') return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-md">REJECTED</span>;
    return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-md">PENDING</span>;
  };

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <ShieldCheck className="text-blue-500" size={32} />
          Insurance Administration
        </h2>
        <p className="text-gray-500 mt-2">Verify policies and process insurance claims.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Policies */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4">Pending Policies</h3>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {pendingPolicies.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No pending policies to verify.</div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-100">
                    <th className="p-4 font-semibold">Patient ID</th>
                    <th className="p-4 font-semibold">Provider / Policy</th>
                    <th className="p-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingPolicies.map((pol) => (
                    <tr key={pol.id} className="border-b border-gray-100 last:border-0">
                      <td className="p-4 font-bold text-gray-800">#{pol.patient_id}</td>
                      <td className="p-4">
                        <p className="font-bold text-gray-800">{pol.provider_name}</p>
                        <p className="text-sm text-gray-500 font-mono">{pol.policy_number}</p>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button disabled={loading} onClick={() => verifyPolicy(pol.id, 'VERIFIED')} className="text-green-600 hover:bg-green-50 p-2 rounded-lg transition-colors">
                            <CheckCircle size={20} />
                          </button>
                          <button disabled={loading} onClick={() => verifyPolicy(pol.id, 'REJECTED')} className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors">
                            <XCircle size={20} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Pending Claims */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4">Insurance Claims</h3>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-96 overflow-y-auto">
            {allClaims.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No claims submitted yet.</div>
            ) : (
              <table className="w-full text-left relative">
                <thead className="sticky top-0 bg-gray-50 shadow-sm">
                  <tr className="text-gray-600 text-sm">
                    <th className="p-4 font-semibold">Claim</th>
                    <th className="p-4 font-semibold">Amount</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allClaims.map((claim) => (
                    <tr key={claim.id} className="border-b border-gray-100 last:border-0">
                      <td className="p-4">
                        <p className="font-bold text-gray-800">#{claim.id}</p>
                        <p className="text-xs text-blue-600 font-medium">Bill #{claim.bill_id}</p>
                      </td>
                      <td className="p-4 font-bold">${claim.claim_amount}</td>
                      <td className="p-4">{getStatusBadge(claim.status)}</td>
                      <td className="p-4 text-right">
                        {claim.status === 'PENDING' && (
                          <div className="flex justify-end gap-2">
                            <button disabled={loading} onClick={() => processClaim(claim.id, 'APPROVED')} className="text-green-600 hover:bg-green-50 p-1.5 rounded-lg transition-colors">
                              <CheckCircle size={18} />
                            </button>
                            <button disabled={loading} onClick={() => processClaim(claim.id, 'REJECTED')} className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors">
                              <XCircle size={18} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
