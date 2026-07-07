import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Activity, Heart, Thermometer, Scale, Plus, Droplets, ArrowUpCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Vitals() {
  const { token, role } = useContext(AuthContext);
  const location = useLocation();
  const patientId = location.state?.patientId || 1; 

  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ 
    patient_id: patientId, 
    blood_pressure: '', 
    heart_rate: '', 
    temperature: '', 
    weight: '',
    sugar_level: ''
  });

  useEffect(() => {
    fetchVitals();
  }, []);

  const fetchVitals = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/engagement/vitals`, { headers: { Authorization: `Bearer ${token}` } });
      setVitals(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (payload.sugar_level === '') payload.sugar_level = null;
      await axios.post('http://localhost:8000/engagement/vitals', payload, { headers: { Authorization: `Bearer ${token}` } });
      setShowModal(false);
      fetchVitals();
      setFormData({ ...formData, blood_pressure: '', heart_rate: '', temperature: '', weight: '', sugar_level: '' });
    } catch (err) { console.error(err); }
  };

  // Prepare chart data (reverse to show chronological left-to-right)
  const chartData = [...vitals].reverse().map(v => ({
    date: new Date(v.recorded_at).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    heart_rate: v.heart_rate,
    temperature: v.temperature,
    weight: v.weight,
    sugar_level: v.sugar_level || null
  }));

  return (
    <div className="p-8 max-w-6xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <Activity className="text-primary w-8 h-8" /> Health Tracker
          </h2>
          <p className="text-gray-500 mt-1">Track your vitals and health progress over time.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-600 transition-colors flex items-center gap-2 shadow-sm shadow-primary/20"
        >
          <Plus size={20} /> Log Vitals
        </button>
      </div>

      {loading ? (
        <div className="text-center text-gray-500 py-10">Loading your health data...</div>
      ) : vitals.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
          <Activity size={64} className="mx-auto text-gray-200 mb-4" />
          <h3 className="text-xl font-bold text-gray-800">No Vitals Recorded</h3>
          <p className="text-gray-500 mt-2">Start tracking your health today by logging your first set of vitals.</p>
        </div>
      ) : (
        <>
          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-80">
              <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                <Heart size={18} className="text-red-500" /> Heart Rate (BPM)
              </h3>
              <ResponsiveContainer width="100%" height="85%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{fontSize: 12, fill: '#888'}} />
                  <YAxis tick={{fontSize: 12, fill: '#888'}} domain={['dataMin - 10', 'dataMax + 10']} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                  <Line type="monotone" dataKey="heart_rate" stroke="#ef4444" strokeWidth={3} dot={{r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff'}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-80">
              <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                <Scale size={18} className="text-blue-500" /> Weight (kg)
              </h3>
              <ResponsiveContainer width="100%" height="85%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{fontSize: 12, fill: '#888'}} />
                  <YAxis tick={{fontSize: 12, fill: '#888'}} domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                  <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff'}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-2xl shadow-sm border border-red-100">
              <Heart size={24} className="text-red-500 mb-2" />
              <p className="text-sm font-bold text-red-800 opacity-80 uppercase tracking-wide">Heart Rate</p>
              <h3 className="text-3xl font-black text-red-600">{vitals[0].heart_rate} <span className="text-sm font-medium">BPM</span></h3>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl shadow-sm border border-blue-100">
              <Scale size={24} className="text-blue-500 mb-2" />
              <p className="text-sm font-bold text-blue-800 opacity-80 uppercase tracking-wide">Weight</p>
              <h3 className="text-3xl font-black text-blue-600">{vitals[0].weight} <span className="text-sm font-medium">kg</span></h3>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl shadow-sm border border-orange-100">
              <Thermometer size={24} className="text-orange-500 mb-2" />
              <p className="text-sm font-bold text-orange-800 opacity-80 uppercase tracking-wide">Temperature</p>
              <h3 className="text-3xl font-black text-orange-600">{vitals[0].temperature} <span className="text-sm font-medium">°C</span></h3>
            </div>
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 rounded-2xl shadow-sm border border-emerald-100">
              <Droplets size={24} className="text-emerald-500 mb-2" />
              <p className="text-sm font-bold text-emerald-800 opacity-80 uppercase tracking-wide">Sugar Level</p>
              <h3 className="text-3xl font-black text-emerald-600">{vitals[0].sugar_level || '--'} <span className="text-sm font-medium">mg/dL</span></h3>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <h3 className="text-lg font-bold text-gray-800 p-6 border-b">Historical Data Log</h3>
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-600">
                  <th className="p-4 font-semibold">Date & Time</th>
                  <th className="p-4 font-semibold">Blood Pressure</th>
                  <th className="p-4 font-semibold">Heart Rate</th>
                  <th className="p-4 font-semibold">Temp (°C)</th>
                  <th className="p-4 font-semibold">Weight (kg)</th>
                  <th className="p-4 font-semibold">Sugar (mg/dL)</th>
                </tr>
              </thead>
              <tbody>
                {vitals.map(v => (
                  <tr key={v.id} className="border-t hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-gray-700 font-medium">
                      {new Date(v.recorded_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="p-4">{v.blood_pressure}</td>
                    <td className="p-4">{v.heart_rate} bpm</td>
                    <td className="p-4">{v.temperature} °C</td>
                    <td className="p-4">{v.weight} kg</td>
                    <td className="p-4">{v.sugar_level ? `${v.sugar_level} mg/dL` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Log New Vitals</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 font-bold text-xl">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Blood Pressure (mmHg)</label>
                  <input type="text" required value={formData.blood_pressure} onChange={e => setFormData({...formData, blood_pressure: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="120/80" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Heart Rate (bpm)</label>
                  <input type="number" required value={formData.heart_rate} onChange={e => setFormData({...formData, heart_rate: parseInt(e.target.value)})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="72" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Temperature (°C)</label>
                  <input type="number" step="0.1" required value={formData.temperature} onChange={e => setFormData({...formData, temperature: parseFloat(e.target.value)})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="37.0" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Weight (kg)</label>
                  <input type="number" step="0.1" required value={formData.weight} onChange={e => setFormData({...formData, weight: parseFloat(e.target.value)})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="70.5" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Blood Sugar (mg/dL) <span className="font-normal text-gray-400">- Optional</span></label>
                  <input type="number" step="0.1" value={formData.sugar_level} onChange={e => setFormData({...formData, sugar_level: e.target.value ? parseFloat(e.target.value) : ''})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="100" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-blue-600 transition-colors shadow-md shadow-primary/20 flex items-center gap-2">
                  <ArrowUpCircle size={18} /> Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
