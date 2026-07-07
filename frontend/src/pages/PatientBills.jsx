import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Receipt, CreditCard, Clock, CheckCircle } from 'lucide-react';

export default function PatientBills() {
  const { token } = useContext(AuthContext);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payLoading, setPayLoading] = useState(null);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const res = await axios.get('http://localhost:8000/billing/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Sort bills so UNPAID appears first
      const sorted = res.data.sort((a, b) => {
        if (a.status === 'UNPAID' && b.status !== 'UNPAID') return -1;
        if (a.status !== 'UNPAID' && b.status === 'UNPAID') return 1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
      setBills(sorted);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handlePayBill = async (billId) => {
    setPayLoading(billId);
    try {
      await axios.put(`http://localhost:8000/billing/${billId}/pay`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Refresh bills
      fetchBills();
    } catch (err) {
      console.error(err);
      alert('Failed to pay bill');
    }
    setPayLoading(null);
  };

  return (
    <div className="max-w-4xl mx-auto mt-6 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <Receipt className="text-primary w-8 h-8"/> My Bills
          </h2>
          <p className="text-gray-500 mt-1">View and securely pay your consultation bills</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center text-gray-500 font-medium">Loading bills...</div>
        ) : bills.length === 0 ? (
          <div className="p-20 text-center flex flex-col items-center">
            <CheckCircle size={48} className="text-green-300 mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Outstanding Bills</h3>
            <p className="text-gray-500">You do not have any bills to pay at this time.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {bills.map(bill => (
              <div key={bill.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${bill.status === 'PAID' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                    <Receipt size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-800">
                      {bill.description || 'Medical Consultation'}
                    </h4>
                    <p className="text-gray-500 text-sm mt-1">Bill #{bill.id} • Date: {new Date(bill.created_at).toLocaleDateString()}</p>
                    <div className="mt-2 inline-flex items-center gap-1">
                      {bill.status === 'PAID' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-green-700 bg-green-100 px-2 py-1 rounded-md">
                          <CheckCircle size={14} /> PAID
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-yellow-700 bg-yellow-100 px-2 py-1 rounded-md">
                          <Clock size={14} /> UNPAID
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 border-t border-gray-100 sm:border-0 pt-4 sm:pt-0">
                  <div className="text-2xl font-bold text-gray-900">
                    Rs. {bill.amount ? bill.amount.toFixed(2) : '0.00'}
                  </div>
                  {bill.status !== 'PAID' && (
                    <button 
                      onClick={() => handlePayBill(bill.id)}
                      disabled={payLoading === bill.id}
                      className="bg-primary text-white px-6 py-2 rounded-xl font-medium hover:bg-blue-600 transition-colors shadow-md disabled:opacity-70 flex items-center gap-2"
                    >
                      {payLoading === bill.id ? 'Processing...' : (
                        <><CreditCard size={18} /> Pay Now</>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
