import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { FileText, Clock, Users, CalendarCheck } from 'lucide-react';
import { useContext } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import PatientProfile from './pages/PatientProfile';
import DoctorList from './pages/DoctorList';
import DoctorProfile from './pages/DoctorProfile';
import Appointments from './pages/Appointments';
import PatientDashboard from './pages/PatientDashboard';
import AIChatbot from './components/AIChatbot';
import AdminDashboard from './pages/AdminDashboard';
import Pharmacy from './pages/Pharmacy';
import WardManagement from './pages/WardManagement';
import BloodBank from './pages/BloodBank';
import StaffManagement from './pages/StaffManagement';
import AmbulanceDispatch from './pages/AmbulanceDispatch';
import Telemedicine from './pages/Telemedicine';
import Vitals from './pages/Vitals';
import Payroll from './pages/Payroll';
import Branches from './pages/Branches';
import DiseasePredictor from './pages/DiseasePredictor';
import NotificationsDropdown from './components/NotificationsDropdown';
import ManageRecords from './pages/ManageRecords';
import ManageBills from './pages/ManageBills';
import DepartmentManagement from './pages/DepartmentManagement';
import InsuranceDashboard from './pages/InsuranceDashboard';
import ManageInsurance from './pages/ManageInsurance';
import PatientReviews from './pages/PatientReviews';
import GlobalSearch from './components/GlobalSearch';
import ManageSchedule from './pages/ManageSchedule';
import AuditLogs from './pages/AuditLogs';
import InpatientManagement from './pages/InpatientManagement';
import MedicineReminders from './pages/MedicineReminders';
import AiChat from './pages/AiChat';
import Feedback from './pages/Feedback';
import EmergencyRequests from './pages/EmergencyRequests';
import PatientDirectory from './pages/PatientDirectory';
import TelemedicineListener from './components/TelemedicineListener';
import PatientBills from './pages/PatientBills';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

const Navigation = () => {
  const { token, role, logout } = useContext(AuthContext);
  return (
    <nav className="flex gap-4 items-center">
      <Link to="/doctors" className="text-gray-600 hover:text-primary font-medium">Find Doctors</Link>
      {!token ? (
        <>
          <Link to="/login" className="text-gray-600 hover:text-primary font-medium">Login</Link>
          <Link to="/register" className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors">Register</Link>
        </>
      ) : (
        <>
          <Link to="/appointments" className="text-gray-600 hover:text-primary font-medium">Appointments</Link>
          <Link to="/dashboard" className="text-gray-600 hover:text-primary font-medium">Dashboard</Link>
          {role === 'PATIENT' && (
            <>
              <Link to="/patient/bills" className="text-gray-600 hover:text-primary font-medium">My Bills</Link>
              <Link to="/profile/patient" className="text-gray-600 hover:text-primary font-medium">My Profile</Link>
            </>
          )}
          {role === 'DOCTOR' && <Link to="/profile/doctor" className="text-gray-600 hover:text-primary font-medium">My Profile</Link>}
          {role === 'ADMIN' && <Link to="/profile/admin" className="text-gray-600 hover:text-primary font-medium">My Profile</Link>}
          <NotificationsDropdown />
          <button onClick={logout} className="text-red-500 hover:text-red-700 font-medium ml-2">Logout</button>
        </>
      )}
    </nav>
  );
};

const DashboardRouter = () => {
  const { role } = useContext(AuthContext);
  if (role === 'PATIENT') return <PatientDashboard />;
  if (role === 'DOCTOR') return <DoctorDashboard />;
  if (role === 'ADMIN') return <AdminDashboard />;
  return <div>Unknown Role</div>;
};

function DoctorDashboard() {
  const { role, logout } = useContext(AuthContext);
  return (
    <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100 max-w-4xl mx-auto mt-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Doctor Dashboard</h2>
          <p className="text-gray-600 mt-1">Manage your appointments, prescriptions, and view patient records.</p>
        </div>
        <GlobalSearch />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/appointments" className="block p-6 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-100 transition-colors">
          <h3 className="font-bold text-primary text-xl mb-2">My Appointments</h3>
          <p className="text-gray-600 text-sm">View and manage your upcoming patient appointments.</p>
        </Link>
        <Link to="/doctor/records" className="block p-6 bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-100 transition-colors">
          <h3 className="font-bold text-purple-700 text-xl mb-2">Manage Records</h3>
          <p className="text-gray-600 text-sm">Add medical records and write prescriptions for patients.</p>
        </Link>
        <Link to="/pharmacy" className="block p-6 bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-100 transition-colors">
          <div className="flex items-center gap-3 text-purple-700 font-bold mb-2">
            <FileText size={24} /> Pharmacy & Prescriptions
          </div>
          <p className="text-sm text-purple-600">Prescribe medicines directly to patients.</p>
        </Link>
        <Link to="/doctor/schedule" className="block p-6 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-100 transition-colors">
          <div className="flex items-center gap-3 text-indigo-700 font-bold mb-2">
            <Clock size={24} /> My Schedule
          </div>
          <p className="text-sm text-indigo-600">Manage your weekly working hours and slots.</p>
        </Link>
        <Link to="/profile/doctor" className="block p-6 bg-green-50 hover:bg-green-100 rounded-lg border border-green-100 transition-colors">
          <h3 className="font-bold text-green-700 text-xl mb-2">My Profile</h3>
          <p className="text-gray-600 text-sm">Update your availability, specialization, and consultation fees.</p>
        </Link>
        <Link to="/inpatient" className="block p-6 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-100 transition-colors">
          <div className="flex items-center gap-3 text-rose-700 font-bold mb-2">
            Inpatient Wards
          </div>
          <p className="text-sm text-rose-600">Admit patients and manage beds.</p>
        </Link>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <TelemedicineListener />
        <div className="min-h-screen bg-gray-50 flex flex-col">
          {/* Navigation Bar */}
          <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold text-primary">MediCare Plus</Link>
            <Navigation />
          </header>

          {/* Main Content Area */}
          <main className="flex-1 p-6">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/doctors" element={<DoctorList />} />
              <Route path="/appointments" element={
                <ProtectedRoute>
                  <Appointments />
                </ProtectedRoute>
              } />
              <Route path="/pharmacy" element={<ProtectedRoute><Pharmacy /></ProtectedRoute>} />
              <Route path="/admin/departments" element={<ProtectedRoute><DepartmentManagement /></ProtectedRoute>} />
              <Route path="/wards" element={<ProtectedRoute><WardManagement /></ProtectedRoute>} />
              <Route path="/blood-bank" element={<ProtectedRoute><BloodBank /></ProtectedRoute>} />
              <Route path="/staff" element={<ProtectedRoute><StaffManagement /></ProtectedRoute>} />
              <Route path="/admin/billing" element={<ProtectedRoute><ManageBills /></ProtectedRoute>} />
              <Route path="/admin/emergencies" element={<ProtectedRoute><EmergencyRequests /></ProtectedRoute>} />
              <Route path="/patients" element={<ProtectedRoute><PatientDirectory /></ProtectedRoute>} />
              <Route path="/patient/bills" element={<ProtectedRoute><PatientBills /></ProtectedRoute>} />
              <Route path="/ambulances" element={<ProtectedRoute><AmbulanceDispatch /></ProtectedRoute>} />
              <Route path="/telemedicine" element={<ProtectedRoute><Telemedicine /></ProtectedRoute>} />
              <Route path="/doctor/records" element={<ProtectedRoute><ManageRecords /></ProtectedRoute>} />
              <Route path="/doctor/schedule" element={<ProtectedRoute><ManageSchedule /></ProtectedRoute>} />
              <Route path="/vitals" element={<ProtectedRoute><Vitals /></ProtectedRoute>} />
              <Route path="/reminders" element={<ProtectedRoute><MedicineReminders /></ProtectedRoute>} />
              <Route path="/ai-chat" element={<ProtectedRoute><AiChat /></ProtectedRoute>} />
              <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
              <Route path="/payroll" element={<ProtectedRoute><Payroll /></ProtectedRoute>} />
              <Route path="/branches" element={<ProtectedRoute><Branches /></ProtectedRoute>} />
              <Route path="/admin/audit-logs" element={<ProtectedRoute><AuditLogs /></ProtectedRoute>} />
              <Route path="/inpatient" element={<ProtectedRoute><InpatientManagement /></ProtectedRoute>} />
              <Route path="/disease-predictor" element={<ProtectedRoute><DiseasePredictor /></ProtectedRoute>} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardRouter />
                </ProtectedRoute>
              } />
              <Route path="/profile/patient" element={
                <ProtectedRoute>
                  <PatientProfile />
                </ProtectedRoute>
              } />
              <Route path="/patient/insurance" element={<ProtectedRoute><InsuranceDashboard /></ProtectedRoute>} />
              <Route path="/patient/reviews" element={<ProtectedRoute><PatientReviews /></ProtectedRoute>} />
              <Route path="/admin/insurance" element={<ProtectedRoute><ManageInsurance /></ProtectedRoute>} />
              <Route path="/profile/doctor" element={
                <ProtectedRoute>
                  <DoctorProfile />
                </ProtectedRoute>
              } />
              <Route path="/profile/admin" element={
                <ProtectedRoute>
                  <AdminProfile />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
          
          {/* AI Chatbot Widget */}
          <AIChatbot />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

function Home() {
  return (
    <div className="bg-white rounded-xl shadow-lg p-10 text-center mt-10 max-w-2xl mx-auto border border-gray-100">
      <h2 className="text-4xl font-extrabold text-gray-800 mb-4">Welcome to MediCare Plus</h2>
      <p className="text-gray-600 mb-8 text-lg">
        Your premium hospital and appointment management platform.
      </p>
      <div className="flex justify-center gap-4">
        <a href="/login" className="bg-primary hover:bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg">
          Login
        </a>
        <a href="/register" className="bg-white hover:bg-gray-50 text-gray-800 px-8 py-3 rounded-xl font-semibold transition-all border border-gray-200 shadow-sm hover:shadow-md">
          Register
        </a>
      </div>
    </div>
  )
}

function Dashboard() {
  const { role, logout } = useContext(AuthContext);
  return (
    <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <button onClick={logout} className="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg font-medium transition-colors">
          Logout
        </button>
      </div>
      <p className="text-gray-600">You are logged in as: <span className="font-semibold text-primary">{role}</span></p>
    </div>
  )
}

function AdminProfile() {
  const { role, logout } = useContext(AuthContext);
  return (
    <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100 max-w-4xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Admin Profile</h2>
        <button onClick={logout} className="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg font-medium transition-colors">
          Logout
        </button>
      </div>
      <div className="p-6 bg-blue-50 text-blue-700 rounded-xl mb-6 font-medium border border-blue-100">
        You are logged in as a System Administrator. You have full access to manage hospital operations, staff, and policies.
      </div>
    </div>
  )
}

export default App;
