import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { DollarSign, CheckCircle, Clock } from 'lucide-react';

export default function Payroll() {
  const { token, role } = useContext(AuthContext);
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayroll();
  }, []);

  const fetchPayroll = async () => {
    try {
      const res = await axios.get('http://localhost:8000/payroll', { headers: { Authorization: `Bearer ${token}` } });
      setPayrolls(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handlePay = async (id) => {
    try {
      await axios.put(`http://localhost:8000/payroll/${id}/pay`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchPayroll();
    } catch (err) { console.error(err); }
  };

  if (role !== 'ADMIN') return <div className="p-8 text-center text-red-500">Access Denied</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Payroll & Accounting</h2>
          <p className="text-gray-500 mt-1">Manage staff salaries and hospital expenses.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 border-b border-gray-100">
              <th className="p-4 font-medium">Staff ID</th>
              <th className="p-4 font-medium">Amount</th>
              <th className="p-4 font-medium">Period</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.map((p) => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="p-4 text-gray-800 font-semibold">Staff #{p.staff_id}</td>
                <td className="p-4 text-gray-800 font-bold flex items-center"><DollarSign size={16} className="text-gray-400 mr-1"/>{p.amount.toFixed(2)}</td>
                <td className="p-4 text-gray-600">{p.month} {p.year}</td>
                <td className="p-4">
                  {p.status === 'Paid' ? (
                    <span className="flex items-center gap-1 text-green-600 text-sm font-bold bg-green-50 px-3 py-1 rounded-full w-max"><CheckCircle size={14}/> Paid</span>
                  ) : (
                    <span className="flex items-center gap-1 text-yellow-600 text-sm font-bold bg-yellow-50 px-3 py-1 rounded-full w-max"><Clock size={14}/> Pending</span>
                  )}
                </td>
                <td className="p-4 text-right">
                  {p.status === 'Pending' && (
                    <button onClick={() => handlePay(p.id)} className="bg-primary text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-600">
                      Process Payment
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {payrolls.length === 0 && !loading && (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">No payroll records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
