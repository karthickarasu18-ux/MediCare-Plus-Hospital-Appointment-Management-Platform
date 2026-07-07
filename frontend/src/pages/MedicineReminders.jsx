import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Pill, Clock, Plus, CheckCircle2, AlertCircle } from 'lucide-react';

export default function MedicineReminders() {
  const { token } = useContext(AuthContext);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    medicine_name: '',
    dosage: '',
    frequency: 'Morning, Evening',
    next_reminder_time: new Date().toISOString().slice(0, 16)
  });

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8000/engagement/reminders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReminders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8000/engagement/reminders', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowModal(false);
      fetchReminders();
    } catch (err) {
      alert("Failed to create reminder.");
      console.error(err);
    }
  };

  const markTaken = async (id) => {
    try {
      await axios.put(`http://localhost:8000/engagement/reminders/${id}/take`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchReminders();
    } catch (err) {
      alert("Failed to update status.");
      console.error(err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <Pill className="text-primary w-8 h-8" /> Medicine Reminders
          </h2>
          <p className="text-gray-500 mt-1">Track your medication and never miss a dose.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-primary hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus size={20} /> Add Reminder
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading reminders...</div>
      ) : reminders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <Pill size={64} className="mx-auto text-gray-200 mb-4" />
          <h3 className="text-xl font-bold text-gray-700 mb-2">No Active Reminders</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">You don't have any medicine reminders set up yet. Add a new reminder to stay on top of your health.</p>
          <button onClick={() => setShowModal(true)} className="text-primary font-bold hover:underline">
            + Add Your First Reminder
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reminders.map(rem => {
            const isDue = new Date(rem.next_reminder_time) <= new Date();
            return (
              <div key={rem.id} className={`bg-white rounded-2xl shadow-sm border ${isDue ? 'border-amber-200 shadow-amber-50' : 'border-gray-100'} p-6 transition-all hover:shadow-md relative overflow-hidden group`}>
                {isDue && (
                  <div className="absolute top-0 right-0 bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
                    <AlertCircle size={12} /> DUE NOW
                  </div>
                )}
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${isDue ? 'bg-amber-50 text-amber-500' : 'bg-blue-50 text-primary'}`}>
                    <Pill size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">{rem.medicine_name}</h3>
                    <p className="text-gray-500 text-sm">{rem.dosage}</p>
                  </div>
                </div>
                
                <div className="mt-6 space-y-3">
                  <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg text-sm">
                    <span className="text-gray-500 flex items-center gap-1"><Clock size={16}/> Frequency</span>
                    <span className="font-medium text-gray-700">{rem.frequency}</span>
                  </div>
                  <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg text-sm">
                    <span className="text-gray-500 flex items-center gap-1"><Clock size={16}/> Next Dose</span>
                    <span className={`font-medium ${isDue ? 'text-amber-600' : 'text-gray-700'}`}>
                      {new Date(rem.next_reminder_time).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={() => markTaken(rem.id)}
                  className={`w-full mt-6 py-2.5 rounded-lg font-bold flex justify-center items-center gap-2 transition-all ${isDue ? 'bg-green-500 hover:bg-green-600 text-white shadow-md shadow-green-500/20' : 'bg-gray-100 hover:bg-green-50 hover:text-green-600 text-gray-600'}`}
                >
                  <CheckCircle2 size={18} /> Mark as Taken
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Add Medicine Reminder</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Medicine Name</label>
                <input type="text" required value={formData.medicine_name} onChange={e => setFormData({...formData, medicine_name: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" placeholder="e.g. Amoxicillin" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Dosage</label>
                <input type="text" required value={formData.dosage} onChange={e => setFormData({...formData, dosage: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" placeholder="e.g. 500mg, 1 tablet" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Frequency</label>
                <select value={formData.frequency} onChange={e => setFormData({...formData, frequency: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all">
                  <option>Morning</option>
                  <option>Morning, Evening</option>
                  <option>Morning, Afternoon, Evening</option>
                  <option>Once daily</option>
                  <option>As needed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">First Dose Time</label>
                <input type="datetime-local" required value={formData.next_reminder_time} onChange={e => setFormData({...formData, next_reminder_time: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
              </div>
              <div className="mt-8 flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-gray-600 font-bold hover:bg-gray-100 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-blue-600 transition-colors shadow-md shadow-primary/20">
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
