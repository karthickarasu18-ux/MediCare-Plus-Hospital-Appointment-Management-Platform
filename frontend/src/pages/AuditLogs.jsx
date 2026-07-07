import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { ShieldAlert, Download, LogIn, Edit, Activity, Search, Trash2 } from 'lucide-react';

export default function AuditLogs() {
  const { token } = useContext(AuthContext);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState('ALL');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:8000/admin/audit-logs?limit=500', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch audit logs.');
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action) => {
    if (action.includes('LOGIN')) return <LogIn size={18} className="text-blue-500" />;
    if (action.includes('DOWNLOAD')) return <Download size={18} className="text-purple-500" />;
    if (action.includes('DELETE')) return <Trash2 size={18} className="text-red-500" />;
    if (action.includes('UPDATE')) return <Edit size={18} className="text-orange-500" />;
    return <Activity size={18} className="text-gray-500" />;
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.target.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.action.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAction = filterAction === 'ALL' || log.action === filterAction;
    return matchesSearch && matchesAction;
  });

  const uniqueActions = ['ALL', ...new Set(logs.map(l => l.action))];

  if (loading) return <div className="text-center p-10 text-gray-500">Loading audit logs...</div>;

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <ShieldAlert className="text-primary" size={32} />
            Security & Audit Logs
          </h2>
          <p className="text-gray-500 mt-2">Monitor all sensitive actions and administrative activity across the system.</p>
        </div>
      </div>

      {error && <div className="p-4 mb-6 bg-red-50 text-red-700 rounded-lg">{error}</div>}

      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by target or action..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary w-full outline-none bg-gray-50"
            />
          </div>
          <select 
            value={filterAction} 
            onChange={(e) => setFilterAction(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-gray-50 min-w-[200px]"
          >
            {uniqueActions.map(action => (
              <option key={action} value={action}>{action}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="py-4 px-6 font-semibold text-gray-700">Timestamp</th>
                <th className="py-4 px-6 font-semibold text-gray-700">User ID</th>
                <th className="py-4 px-6 font-semibold text-gray-700">Action</th>
                <th className="py-4 px-6 font-semibold text-gray-700">Target / Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-gray-500">No logs found matching your criteria.</td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-6 text-sm text-gray-500 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-3 px-6 font-medium text-gray-700">
                      User #{log.user_id}
                    </td>
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-2">
                        {getActionIcon(log.action)}
                        <span className="font-bold text-gray-800 text-sm">{log.action}</span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-sm text-gray-600">
                      {log.target}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
