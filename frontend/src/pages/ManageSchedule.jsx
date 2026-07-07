import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { CalendarClock, PlusCircle, Trash2, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import QuickEmergencyAccess from '../components/QuickEmergencyAccess';

export default function ManageSchedule() {
  const { token } = useContext(AuthContext);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [newSlot, setNewSlot] = useState({ day_of_week: 'Monday', start_time: '09:00', end_time: '17:00' });
  
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      const res = await axios.get('http://localhost:8000/doctors/me/schedule', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSchedule(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch schedule.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    
    // Basic validation
    if (newSlot.start_time >= newSlot.end_time) {
      return setError('End time must be after start time.');
    }
    
    try {
      await axios.post('http://localhost:8000/doctors/me/schedule', newSlot, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(`Successfully added schedule for ${newSlot.day_of_week}!`);
      fetchSchedule(); // Refresh the list
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add schedule.');
    }
  };

  const handleDeleteSlot = async (id) => {
    setMessage('');
    setError('');
    try {
      await axios.delete(`http://localhost:8000/doctors/me/schedule/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Schedule slot removed.');
      fetchSchedule();
    } catch (err) {
      setError('Failed to delete slot.');
    }
  };

  // Helper to get slots for a specific day
  const getSlotsForDay = (day) => {
    return schedule.filter(s => s.day_of_week === day).sort((a, b) => a.start_time.localeCompare(b.start_time));
  };

  if (loading) return <div className="text-center p-10 text-gray-500">Loading schedule...</div>;

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <CalendarClock className="text-primary" size={32} />
          My Weekly Schedule
        </h2>
        <p className="text-gray-500 mt-2">Manage your availability for patient appointments.</p>
      </div>

      <QuickEmergencyAccess />

      {message && <div className="p-4 mb-6 bg-green-50 text-green-700 rounded-lg flex items-center gap-2"><CheckCircle size={20}/> {message}</div>}
      {error && <div className="p-4 mb-6 bg-red-50 text-red-700 rounded-lg flex items-center gap-2"><AlertCircle size={20}/> {error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Add Slot Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sticky top-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <PlusCircle size={20} className="text-green-500"/> Add Availability
            </h3>
            
            <form onSubmit={handleAddSlot} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Day of Week</label>
                <select 
                  value={newSlot.day_of_week} 
                  onChange={(e) => setNewSlot({...newSlot, day_of_week: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-primary bg-gray-50"
                >
                  {daysOfWeek.map(day => <option key={day} value={day}>{day}</option>)}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input 
                    type="time" 
                    required
                    value={newSlot.start_time}
                    onChange={(e) => setNewSlot({...newSlot, start_time: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-primary bg-gray-50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input 
                    type="time" 
                    required
                    value={newSlot.end_time}
                    onChange={(e) => setNewSlot({...newSlot, end_time: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-primary bg-gray-50 text-sm"
                  />
                </div>
              </div>
              
              <button type="submit" className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-2 rounded-lg transition-colors mt-4">
                Add Slot
              </button>
            </form>
          </div>
        </div>

        {/* Weekly View */}
        <div className="lg:col-span-2 space-y-4">
          {daysOfWeek.map(day => {
            const daySlots = getSlotsForDay(day);
            const isToday = new Date().toLocaleDateString('en-US', { weekday: 'long' }) === day;
            
            return (
              <div key={day} className={`bg-white rounded-xl shadow-sm border ${isToday ? 'border-primary shadow-md' : 'border-gray-100'} p-5 flex flex-col md:flex-row gap-4 items-start md:items-center`}>
                <div className="w-32 flex-shrink-0">
                  <h4 className={`font-bold text-lg ${isToday ? 'text-primary' : 'text-gray-800'}`}>
                    {day} {isToday && <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full ml-1">Today</span>}
                  </h4>
                </div>
                
                <div className="flex-1 flex flex-wrap gap-2">
                  {daySlots.length === 0 ? (
                    <span className="text-sm text-gray-400 italic bg-gray-50 px-3 py-1 rounded-md border border-gray-100">Unavailable / Off</span>
                  ) : (
                    daySlots.map(slot => (
                      <div key={slot.id} className="flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 px-3 py-1.5 rounded-lg text-sm group transition-colors">
                        <Clock size={14} className="text-blue-400" />
                        <span className="font-medium">{slot.start_time} - {slot.end_time}</span>
                        <button 
                          onClick={() => handleDeleteSlot(slot.id)}
                          className="ml-1 text-blue-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Remove Slot"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
