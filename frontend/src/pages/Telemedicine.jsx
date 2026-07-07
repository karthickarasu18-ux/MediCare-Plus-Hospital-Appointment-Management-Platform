import { useState, useContext, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Video, PhoneOff, Mic, MicOff, Camera, CameraOff, Receipt, X } from 'lucide-react';
import axios from 'axios';

export default function Telemedicine() {
  const { role, token } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const appointmentId = location.state?.appointmentId;
  const patientName = location.state?.patientName || 'Patient';
  const rawPatientId = location.state?.rawPatientId;
  const doctorName = location.state?.doctorName || 'Doctor';

  const [inCall, setInCall] = useState(false);
  const [meetingLink, setMeetingLink] = useState('');
  
  const [showBillModal, setShowBillModal] = useState(false);
  const [billAmount, setBillAmount] = useState('');
  const [billDescription, setBillDescription] = useState('Telemedicine Consultation Fee');
  const [billLoading, setBillLoading] = useState(false);
  const [billSuccess, setBillSuccess] = useState(false);
  
  useEffect(() => {
    if (appointmentId) {
      initSession();
    }
  }, [appointmentId]);

  useEffect(() => {
    let interval;
    if (role === 'PATIENT' && appointmentId) {
      interval = setInterval(async () => {
        try {
          const res = await axios.get('http://localhost:8000/appointments/me', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const appt = res.data.find(a => a.id === appointmentId);
          if (appt && appt.status === 'COMPLETED') {
            navigate('/patient/bills');
          }
        } catch (e) {
          console.error('Error polling appointment status', e);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [role, appointmentId, token, navigate]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (role === 'DOCTOR' && appointmentId) {
        fetch(`http://localhost:8000/appointments/${appointmentId}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status: 'COMPLETED' }),
          keepalive: true
        }).catch(() => {});
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [role, appointmentId, token]);

  const initSession = async () => {
    try {
      // For doctor or patient, POST will either create or fetch existing
      // Alternatively, patient could just GET, but we'll use POST for simplicity 
      // if role == DOCTOR, wait, Patient doesn't have POST auth in our route (only Admin/Doctor).
      // So let's check role.
      if (role === 'DOCTOR' || role === 'ADMIN') {
        const res = await axios.post('http://localhost:8000/engagement/telemedicine', {
          appointment_id: appointmentId
        }, { headers: { Authorization: `Bearer ${token}` } });
        setMeetingLink(res.data.meeting_link);
      } else {
        const res = await axios.get(`http://localhost:8000/engagement/telemedicine/${appointmentId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMeetingLink(res.data.meeting_link);
      }
    } catch (err) {
      console.error(err);
      // Fallback local construct if backend fails
      setMeetingLink(`https://meet.jit.si/MediCarePlus_Consultation_${appointmentId}`);
    }
  };
  
  // If no appointment context is passed, show error
  if (!appointmentId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)]">
        <Video size={48} className="text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">No Active Session</h2>
        <p className="text-gray-500 mb-6">Please join a video consultation directly from your Appointments list.</p>
        <button onClick={() => navigate('/appointments')} className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-600">
          Go to Appointments
        </button>
      </div>
    );
  }

  const handleGenerateBill = async (e) => {
    e.preventDefault();
    const actualPatientId = rawPatientId || (patientName.includes('#') ? parseInt(patientName.split('#')[1]) : null);
    
    if (!actualPatientId) return alert('Patient ID missing, cannot generate bill.');
    setBillLoading(true);
    try {
      await axios.post('http://localhost:8000/billing/', {
        patient_id: actualPatientId,
        amount: parseFloat(billAmount),
        description: billDescription
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBillSuccess(true);
      setTimeout(() => setShowBillModal(false), 2000);
    } catch (err) {
      console.error(err);
      alert('Failed to generate bill: ' + (err.response?.data?.detail || err.message));
    }
    setBillLoading(false);
  };

  const displayName = role === 'PATIENT' ? patientName : `Dr. ${doctorName}`;

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto h-[calc(100vh-80px)] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <Video className="text-primary" /> Telemedicine Consultation
          </h2>
          <p className="text-gray-500 mt-1">
            {role === 'PATIENT' ? `Consultation with Dr. ${doctorName}` : `Consultation with ${patientName}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {role === 'DOCTOR' && (
            <button 
              onClick={() => setShowBillModal(true)}
              className="bg-green-50 text-green-700 px-4 py-2 rounded-lg font-medium hover:bg-green-100 transition-colors flex items-center gap-2"
            >
              <Receipt size={18} /> Create Bill
            </button>
          )}
          <button 
            onClick={async () => {
              if (role === 'DOCTOR') {
                try {
                  await axios.put(`http://localhost:8000/appointments/${appointmentId}/status`, { status: 'COMPLETED' }, {
                    headers: { Authorization: `Bearer ${token}` }
                  });
                } catch (e) {
                  console.error('Failed to update status', e);
                }
              }
              navigate(role === 'PATIENT' ? '/patient/bills' : '/appointments');
            }}
            className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-100 transition-colors flex items-center gap-2"
          >
            <PhoneOff size={18} /> Leave Session
          </button>
        </div>
      </div>

      <div className="flex-1 bg-gray-900 rounded-2xl shadow-xl overflow-hidden border border-gray-800 relative">
        {!inCall ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 text-white">
            <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-lg border border-gray-700">
              <Video size={40} className="text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Ready to join?</h3>
            <p className="text-gray-400 mb-8 max-w-md text-center">Make sure you are in a quiet environment. The consultation is securely encrypted.</p>
            <button 
              onClick={() => setInCall(true)}
              className="bg-primary text-white px-8 py-3 rounded-full font-bold hover:bg-blue-600 transition-all shadow-[0_0_15px_rgba(37,99,235,0.5)] transform hover:scale-105"
            >
              Join Call Now
            </button>
          </div>
        ) : (
          <iframe 
            src={`${meetingLink}#userInfo.displayName="${encodeURIComponent(displayName)}"&config.prejoinPageEnabled=false&config.toolbarButtons=["camera","chat","desktop","fullscreen","microphone","raisehand","videoquality"]`}
            allow="camera; microphone; fullscreen; display-capture; autoplay"
            className="w-full h-full border-0"
          ></iframe>
        )}
      </div>

      {showBillModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Receipt className="text-primary" /> Create Patient Bill
              </h3>
              <button onClick={() => setShowBillModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleGenerateBill} className="p-6 space-y-4">
              {billSuccess ? (
                <div className="p-4 bg-green-50 text-green-700 rounded-lg text-center font-medium border border-green-100">
                  Bill generated successfully!
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Amount (Rs)</label>
                    <input 
                      type="number" 
                      required
                      min="0"
                      value={billAmount}
                      onChange={(e) => setBillAmount(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      placeholder="e.g. 500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <input 
                      type="text" 
                      required
                      value={billDescription}
                      onChange={(e) => setBillDescription(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      placeholder="Consultation details..."
                    />
                  </div>
                  <div className="pt-2">
                    <button 
                      type="submit" 
                      disabled={billLoading}
                      className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-blue-600 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-[0_4px_14px_0_rgba(37,99,235,0.39)]"
                    >
                      {billLoading ? 'Generating...' : 'Confirm & Generate Bill'}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
