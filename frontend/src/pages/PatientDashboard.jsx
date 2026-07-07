import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Activity, Brain, ShieldCheck, Star, Pill } from 'lucide-react';

export default function PatientDashboard() {
  const { token, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('records');
  const [data, setData] = useState({
    records: [],
    prescriptions: [],
    tests: [],
    bills: []
  });
  const [loading, setLoading] = useState(true);
  const [sosStatus, setSosStatus] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let endpoint = '';
      if (activeTab === 'records') endpoint = 'clinical/records';
      else if (activeTab === 'prescriptions') endpoint = 'clinical/prescriptions';
      else if (activeTab === 'tests') endpoint = 'clinical/tests';
      else if (activeTab === 'bills') endpoint = 'billing/';

      const res = await axios.get(`http://localhost:8000/${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(prev => ({ ...prev, [activeTab]: res.data }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (billId) => {
    try {
      await axios.put(`http://localhost:8000/billing/${billId}/pay`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData(); // Refresh bills
    } catch (err) {
      console.error("Payment failed", err);
    }
  };

  const handleSOS = async () => {
    if (!window.confirm("Are you sure you want to trigger an Emergency SOS?")) return;
    try {
      setSosStatus("sending");
      await axios.post('http://localhost:8000/final/emergency', {
        location: "Patient Location (GPS)",
        nature_of_emergency: "SOS Alert from Dashboard",
        priority: "Critical"
      }, { headers: { Authorization: `Bearer ${token}` } });
      setSosStatus("sent");
      setTimeout(() => setSosStatus(null), 5000);
    } catch (err) {
      console.error(err);
      alert("Failed to send SOS. Please call emergency services directly!");
      setSosStatus(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">My Dashboard</h2>
        <button
          onClick={handleSOS}
          disabled={sosStatus !== null}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-lg transition-all ${
            sosStatus === 'sent' ? 'bg-green-500 text-white shadow-green-500/30' :
            sosStatus === 'sending' ? 'bg-red-400 text-white cursor-wait' :
            'bg-red-600 hover:bg-red-700 text-white shadow-red-600/30 hover:scale-105 animate-pulse'
          }`}
        >
          <Activity size={20} />
          {sosStatus === 'sent' ? 'SOS Sent!' : sosStatus === 'sending' ? 'Sending...' : 'EMERGENCY SOS'}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden mb-6">
        <div className="flex border-b border-gray-200">
          {['records', 'prescriptions', 'tests', 'bills'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-center font-medium transition-colors ${activeTab === tab ? 'bg-primary/5 text-primary border-b-2 border-primary' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
        
        <div className="p-6 min-h-[300px]">
          {loading ? (
            <div className="text-center text-gray-500 mt-10">Loading...</div>
          ) : (
            <>
              {activeTab === 'records' && (
                <div className="space-y-4">
                  {data.records.map(record => (
                    <div key={record.id} className="border p-4 rounded-lg">
                      <h4 className="font-bold text-gray-800">{record.diagnosis}</h4>
                      <p className="text-gray-600 mt-2">{record.treatment}</p>
                      <p className="text-xs text-gray-400 mt-4">Date: {new Date(record.created_at).toLocaleDateString()}</p>
                    </div>
                  ))}
                  {data.records.length === 0 && <p className="text-gray-500 text-center">No medical records found.</p>}
                </div>
              )}

              {activeTab === 'prescriptions' && (
                <div className="space-y-4">
                  {data.prescriptions.map(prescription => (
                    <div key={prescription.id} className="border p-4 rounded-lg bg-blue-50/30">
                      <h4 className="font-bold text-primary text-lg">{prescription.medicine_name}</h4>
                      <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                        <div><span className="text-gray-500">Dosage:</span> <span className="font-medium text-gray-800">{prescription.dosage}</span></div>
                        <div><span className="text-gray-500">Frequency:</span> <span className="font-medium text-gray-800">{prescription.frequency}</span></div>
                        <div><span className="text-gray-500">Duration:</span> <span className="font-medium text-gray-800">{prescription.duration}</span></div>
                      </div>
                      {prescription.notes && <p className="text-gray-600 mt-3 text-sm italic">"{prescription.notes}"</p>}
                    </div>
                  ))}
                  {data.prescriptions.length === 0 && <p className="text-gray-500 text-center">No prescriptions found.</p>}
                </div>
              )}

              {activeTab === 'tests' && (
                <div className="space-y-4">
                  {data.tests.map(test => (
                    <div key={test.id} className="border p-4 rounded-lg flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-gray-800">{test.test_name}</h4>
                        <p className="text-xs text-gray-400 mt-1">Requested on: {new Date(test.created_at).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${test.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {test.status}
                        </span>
                      </div>
                    </div>
                  ))}
                  {data.tests.length === 0 && <p className="text-gray-500 text-center">No lab tests found.</p>}
                </div>
              )}

              {activeTab === 'bills' && (
                <div className="space-y-4">
                  {data.bills.map(bill => (
                    <div key={bill.id} className="border p-4 rounded-lg flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-gray-800">{bill.description}</h4>
                        <p className="text-lg font-bold text-primary mt-1">${bill.amount.toFixed(2)}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${bill.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {bill.status}
                        </span>
                        {bill.status === 'UNPAID' && (
                          <button onClick={() => handlePay(bill.id)} className="bg-primary hover:bg-blue-600 text-white px-4 py-1.5 rounded text-sm transition-colors">
                            Pay Now
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {data.bills.length === 0 && <p className="text-gray-500 text-center">No bills found.</p>}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Link to="/vitals" className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex items-center gap-4 hover:shadow-lg hover:border-primary transition-all group">
          <div className="p-4 bg-pink-50 text-pink-500 rounded-full group-hover:bg-pink-500 group-hover:text-white transition-colors">
            <Activity size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">My Vitals History</h3>
            <p className="text-sm text-gray-500">Track your blood pressure, weight, and more.</p>
          </div>
        </Link>
        <Link to="/reminders" className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex items-center gap-4 hover:shadow-lg hover:border-primary transition-all group">
          <div className="p-4 bg-teal-50 text-teal-500 rounded-full group-hover:bg-teal-500 group-hover:text-white transition-colors">
            <Pill size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">Medicine Reminders</h3>
            <p className="text-sm text-gray-500">Manage and track your medication.</p>
          </div>
        </Link>
        <Link to="/patient/insurance" className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex items-center gap-4 hover:shadow-lg hover:border-primary transition-all group">
          <div className="p-4 bg-blue-50 text-blue-500 rounded-full group-hover:bg-blue-500 group-hover:text-white transition-colors">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">Insurance</h3>
            <p className="text-sm text-gray-500">View coverage details.</p>
          </div>
        </Link>
        <Link to="/feedback" className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex items-center gap-4 hover:shadow-lg hover:border-primary transition-all group">
          <div className="p-4 bg-orange-50 text-orange-500 rounded-full group-hover:bg-orange-500 group-hover:text-white transition-colors">
            <Star size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">Feedback</h3>
            <p className="text-sm text-gray-500">Rate your experience.</p>
          </div>
        </Link>
        <Link to="/ai-chat" className="bg-gradient-to-br from-indigo-900 to-blue-900 rounded-xl shadow-md p-6 border border-indigo-800 flex items-center gap-4 hover:shadow-lg transform hover:-translate-y-1 transition-all group">
          <div className="p-4 bg-indigo-800 text-white rounded-full group-hover:scale-110 transition-transform shadow-inner">
            <Brain size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">AI Health Assistant</h3>
            <p className="text-sm text-indigo-200 mt-1">Get immediate guidance and answers.</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
