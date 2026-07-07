import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { Video } from 'lucide-react';

export default function Appointments() {
  const { token, role } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Booking Form State
  const [isBooking, setIsBooking] = useState(!!location.state?.doctorId);
  const [formData, setFormData] = useState({ 
    doctor_id: location.state?.doctorId || '', 
    date: '', 
    time: '', 
    notes: '' 
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchAppointments();
    if (role === 'PATIENT') {
      fetchDoctors();
    }
  }, [role]);

  const fetchAppointments = async () => {
    try {
      const endpoint = role === 'ADMIN' ? 'http://localhost:8000/appointments/' : 'http://localhost:8000/appointments/me';
      const res = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await axios.get('http://localhost:8000/doctors', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDoctors(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8000/appointments/', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Appointment booked successfully!');
      setIsBooking(false);
      fetchAppointments();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err.response?.data);
      setMessage(err.response?.data?.detail || 'Failed to book appointment');
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:8000/appointments/${id}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAppointments();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-center p-10 text-gray-500">Loading appointments...</div>;

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">Appointments</h2>
        {role === 'PATIENT' && !isBooking && (
          <button onClick={() => setIsBooking(true)} className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors shadow-md">
            Book Appointment
          </button>
        )}
      </div>

      {message && (
        <div className={`p-4 rounded-lg mb-6 font-medium ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message}
        </div>
      )}

      {isBooking ? (
        <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100 mb-8">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Book New Appointment</h3>
          <form onSubmit={handleBooking} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Doctor</label>
                <select required value={formData.doctor_id} onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                  <option value="">-- Select a Doctor --</option>
                  {doctors.map(doc => (
                    <option key={doc.id} value={doc.id}>Dr. {doc.full_name} ({doc.specialization || 'General'})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input type="time" required value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                <textarea rows="3" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"></textarea>
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-600">Confirm Booking</button>
              <button type="button" onClick={() => setIsBooking(false)} className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-200">Cancel</button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="p-4 font-semibold text-gray-600">ID</th>
              <th className="p-4 font-semibold text-gray-600">{role === 'ADMIN' ? 'Doctor & Patient' : role === 'PATIENT' ? 'Doctor' : 'Patient ID'}</th>
              <th className="p-4 font-semibold text-gray-600">Date & Time</th>
              <th className="p-4 font-semibold text-gray-600">Status</th>
              <th className="p-4 font-semibold text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appt) => (
              <tr key={appt.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                <td className="p-4 text-gray-700 font-medium">#{appt.id}</td>
                <td className="p-4 text-gray-700">
                  {role === 'ADMIN' ? (
                    <>
                      <span className="font-medium">Dr. {appt.doctor?.full_name || 'Unknown'}</span>
                      <br />
                      <span className="text-sm text-gray-500">Patient #{appt.patient_id}</span>
                    </>
                  ) : role === 'PATIENT' ? (
                    `Dr. ${appt.doctor?.full_name || 'Unknown'}`
                  ) : (
                    `Patient #${appt.patient_id}`
                  )}
                </td>
                <td className="p-4 text-gray-700">{appt.date} at {appt.time}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold
                    ${appt.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 
                      appt.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {appt.status}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  {(appt.status === 'CONFIRMED' || appt.status === 'IN_PROGRESS') && (
                    <button 
                      onClick={async () => {
                        if (role === 'DOCTOR') {
                          await handleStatusUpdate(appt.id, 'IN_PROGRESS');
                        }
                        navigate('/telemedicine', { 
                          state: { 
                            appointmentId: appt.id, 
                            doctorName: appt.doctor?.full_name,
                            patientName: `Patient #${appt.patient_id}`,
                            rawPatientId: appt.patient_id
                          } 
                        });
                      }}
                      className="bg-blue-50 text-primary hover:bg-blue-100 px-3 py-1.5 rounded-lg font-medium text-sm inline-flex items-center gap-1"
                    >
                      <Video size={16} /> Join Call
                    </button>
                  )}
                  {role === 'DOCTOR' && appt.status === 'SCHEDULED' && (
                    <>
                      <button onClick={() => handleStatusUpdate(appt.id, 'CONFIRMED')} className="text-green-600 hover:text-green-800 font-medium text-sm ml-2">Approve</button>
                      <button onClick={() => handleStatusUpdate(appt.id, 'CANCELLED')} className="text-red-600 hover:text-red-800 font-medium text-sm ml-2">Cancel</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {appointments.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-gray-500">
                  No appointments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
