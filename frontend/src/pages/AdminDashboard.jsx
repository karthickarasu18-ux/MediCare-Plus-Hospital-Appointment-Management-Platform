import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Users, Calendar, Settings, FileText, Clipboard, Activity, PhoneCall, Stethoscope, Droplets, BedDouble, AlertTriangle, TrendingUp, Star, ShieldCheck, Receipt } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const { token } = useContext(AuthContext);
  const [stats, setStats] = useState({
    total_appointments: 0,
    total_consultations: 0,
    total_admissions: 0,
    revenue: 0,
    average_rating: 0,
    department_stats: []
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:8000/final/analytics/admin', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
    } catch (err) { console.error(err); }
  };

  return (
    <div className="max-w-7xl mx-auto mt-6 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2"><TrendingUp className="text-primary"/> Analytics Dashboard</h2>
          <p className="text-gray-500 mt-1">High-level overview of hospital performance</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-4 bg-blue-50 text-blue-500 rounded-xl"><Calendar size={32} /></div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase">Total Appointments</p>
            <h3 className="text-2xl font-black text-gray-800">{stats.total_appointments}</h3>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-4 bg-emerald-50 text-emerald-500 rounded-xl"><BedDouble size={32} /></div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase">Admissions</p>
            <h3 className="text-2xl font-black text-gray-800">{stats.total_admissions}</h3>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-4 bg-amber-50 text-amber-500 rounded-xl"><Star size={32} /></div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase">Avg Rating</p>
            <h3 className="text-2xl font-black text-gray-800">{stats.average_rating.toFixed(1)} / 5</h3>
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-sm border border-green-400 p-6 flex items-center gap-4 text-white hover:shadow-md transition-shadow">
          <div className="p-4 bg-white/20 rounded-xl"><TrendingUp size={32} /></div>
          <div>
            <p className="text-sm font-bold text-green-100 uppercase">Total Revenue</p>
            <h3 className="text-2xl font-black">Rs. {stats.revenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-6 text-lg">Department Performance (Appointments)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.department_stats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{fontSize: 12, fill: '#888'}} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize: 12, fill: '#888'}} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="appointments" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-4 text-lg">Quick Actions</h3>
          <div className="space-y-3">
            <Link to="/admin/emergencies" className="w-full flex items-center gap-3 p-4 bg-red-50 text-red-700 font-bold rounded-xl hover:bg-red-100 transition-colors">
              <AlertTriangle size={20} /> View Emergency SOS
            </Link>
            <Link to="/inpatient" className="w-full flex items-center gap-3 p-4 bg-indigo-50 text-indigo-700 font-bold rounded-xl hover:bg-indigo-100 transition-colors">
              <BedDouble size={20} /> Manage Inpatients
            </Link>
            <Link to="/patients" className="w-full flex items-center gap-3 p-4 bg-gray-50 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-colors">
              <Users size={20} /> Patient Directory
            </Link>
            <Link to="/doctors" className="w-full flex items-center gap-3 p-4 bg-gray-50 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-colors">
              <Stethoscope size={20} /> Staff & Doctors
            </Link>
            <Link to="/admin/insurance" className="w-full flex items-center gap-3 p-4 bg-blue-50 text-blue-700 font-bold rounded-xl hover:bg-blue-100 transition-colors">
              <ShieldCheck size={20} /> Manage Insurance
            </Link>
            <Link to="/admin/billing" className="w-full flex items-center gap-3 p-4 bg-emerald-50 text-emerald-700 font-bold rounded-xl hover:bg-emerald-100 transition-colors">
              <Receipt size={20} /> Manage Billing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
