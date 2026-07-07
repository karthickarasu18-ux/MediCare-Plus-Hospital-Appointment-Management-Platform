import { useEffect, useContext, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

// Keep track of appointments we've already auto-joined in this session
const joinedAppointments = new Set();

export default function TelemedicineListener() {
  const { token, role } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const pollingRef = useRef(null);

  useEffect(() => {
    // Only poll if the user is a PATIENT and is logged in
    // Don't poll if they are already on the telemedicine page
    if (!token || role !== 'PATIENT' || location.pathname === '/telemedicine') {
      if (pollingRef.current) clearInterval(pollingRef.current);
      return;
    }

    const checkActiveCalls = async () => {
      try {
        const res = await axios.get('http://localhost:8000/appointments/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Find any appointment that is currently IN_PROGRESS and hasn't been joined yet
        const activeCall = res.data.find(appt => appt.status === 'IN_PROGRESS' && !joinedAppointments.has(appt.id));
        
        if (activeCall) {
          // Mark this appointment as joined so we don't yank the patient back if they leave
          joinedAppointments.add(activeCall.id);
          clearInterval(pollingRef.current);
          
          navigate('/telemedicine', { 
            state: { 
              appointmentId: activeCall.id, 
              doctorName: activeCall.doctor?.full_name,
              patientName: `Patient #${activeCall.patient_id}`,
              rawPatientId: activeCall.patient_id
            },
            replace: true
          });
        }
      } catch (err) {
        console.error("Error polling for active calls:", err);
      }
    };

    // Initial check
    checkActiveCalls();

    // Poll every 5 seconds
    pollingRef.current = setInterval(checkActiveCalls, 5000);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [token, role, navigate, location.pathname]);

  return null; // This component doesn't render anything
}
