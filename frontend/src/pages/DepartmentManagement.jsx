import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Building2, Plus, UserPlus, Users, CalendarCheck, CheckCircle } from 'lucide-react';

export default function DepartmentManagement() {
  const { token } = useContext(AuthContext);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [stats, setStats] = useState({});
  
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptDesc, setNewDeptDesc] = useState('');
  
  const [assignDeptId, setAssignDeptId] = useState('');
  const [assignDoctorId, setAssignDoctorId] = useState('');
  
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [deptRes, docRes] = await Promise.all([
        axios.get('http://localhost:8000/departments/'),
        axios.get('http://localhost:8000/doctors/', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setDepartments(deptRes.data);
      setDoctors(docRes.data);
      
      // Fetch stats for all departments
      const statsObj = {};
      for (const dept of deptRes.data) {
        try {
          const st = await axios.get(`http://localhost:8000/departments/${dept.id}/stats`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          statsObj[dept.id] = st.data;
        } catch (e) {
          console.error('Failed to fetch stats for dept', dept.id);
        }
      }
      setStats(statsObj);
    } catch (err) {
      console.error(err);
      setError('Failed to load data');
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      await axios.post('http://localhost:8000/departments/', {
        name: newDeptName,
        description: newDeptDesc
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Department created successfully!');
      setNewDeptName('');
      setNewDeptDesc('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create department');
    }
    setLoading(false);
  };

  const handleAssignDoctor = async (e) => {
    e.preventDefault();
    if (!assignDeptId || !assignDoctorId) return setError('Select both a department and a doctor.');
    setLoading(true);
    setMessage('');
    setError('');
    try {
      await axios.put(`http://localhost:8000/departments/${assignDeptId}/assign/${assignDoctorId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Doctor assigned successfully!');
      setAssignDeptId('');
      setAssignDoctorId('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to assign doctor');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <Building2 className="text-primary" size={32} />
          Department Management
        </h2>
        <p className="text-gray-500 mt-2">Create departments, assign doctors, and track performance statistics.</p>
      </div>

      {message && <div className="p-4 mb-6 bg-green-50 text-green-700 rounded-lg flex items-center gap-2"><CheckCircle size={20}/> {message}</div>}
      {error && <div className="p-4 mb-6 bg-red-50 text-red-700 rounded-lg">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Create Department Form */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 lg:col-span-1 h-fit">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-4">
            <Plus size={20} className="text-primary" /> Create Department
          </h3>
          <form onSubmit={handleCreateDepartment} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department Name</label>
              <input 
                type="text" 
                required
                value={newDeptName}
                onChange={e => setNewDeptName(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-gray-50"
                placeholder="e.g. Cardiology"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea 
                required
                rows="3"
                value={newDeptDesc}
                onChange={e => setNewDeptDesc(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-gray-50"
                placeholder="Brief description of the department..."
              ></textarea>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              {loading ? 'Creating...' : 'Create Department'}
            </button>
          </form>
        </div>

        {/* Assign Doctor Form */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 lg:col-span-2 h-fit">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-4">
            <UserPlus size={20} className="text-green-500" /> Assign Doctor to Department
          </h3>
          <form onSubmit={handleAssignDoctor} className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Doctor</label>
              <select 
                value={assignDoctorId}
                onChange={e => setAssignDoctorId(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-gray-50"
              >
                <option value="">-- Choose Doctor --</option>
                {doctors.map(doc => (
                  <option key={doc.id} value={doc.id}>
                    Dr. {doc.full_name || 'Unknown'} {doc.department_id ? `(Current: Dept #${doc.department_id})` : '(Unassigned)'}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Department</label>
              <select 
                value={assignDeptId}
                onChange={e => setAssignDeptId(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-gray-50"
              >
                <option value="">-- Choose Department --</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition-colors w-full md:w-auto"
            >
              Assign
            </button>
          </form>
        </div>

      </div>

      {/* Departments List & Stats */}
      <h3 className="text-2xl font-bold text-gray-800 mb-4">Department Statistics</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.length === 0 && (
          <div className="col-span-full p-8 text-center text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100">
            No departments created yet.
          </div>
        )}
        
        {departments.map(dept => (
          <div key={dept.id} className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6 bg-gradient-to-r from-blue-50 to-white border-b border-gray-100">
              <h4 className="text-xl font-bold text-gray-800">{dept.name}</h4>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{dept.description}</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg flex flex-col items-center justify-center border border-gray-100">
                  <Users className="text-blue-500 mb-2" size={24} />
                  <span className="text-2xl font-bold text-gray-800">{stats[dept.id]?.total_doctors || 0}</span>
                  <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1">Doctors</span>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg flex flex-col items-center justify-center border border-gray-100">
                  <CalendarCheck className="text-purple-500 mb-2" size={24} />
                  <span className="text-2xl font-bold text-gray-800">{stats[dept.id]?.total_appointments || 0}</span>
                  <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1">Appointments</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
