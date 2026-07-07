import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Droplet, Plus, Minus } from 'lucide-react';

export default function BloodBank() {
  const { token, role } = useContext(AuthContext);
  const [bloodStock, setBloodStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const res = await axios.get('http://localhost:8000/blood-bank', { headers: { Authorization: `Bearer ${token}` } });
      setBloodStock(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const updateStock = async (bloodGroup, currentUnits, change) => {
    const newUnits = Math.max(0, currentUnits + change);
    try {
      await axios.post(`http://localhost:8000/blood-bank/update?blood_group=${encodeURIComponent(bloodGroup)}&units_available=${newUnits}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchStock();
    } catch (err) { console.error('Failed to update stock', err); }
  };

  const defaultGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Blood Bank Inventory</h2>
          <p className="text-gray-500 mt-1">Monitor and manage hospital blood stock levels.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {defaultGroups.map(group => {
          const stock = bloodStock.find(s => s.blood_group === group) || { units_available: 0 };
          const isLow = stock.units_available < 10;
          
          return (
            <div key={group} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center relative overflow-hidden group">
              <div className={`absolute top-0 w-full h-1 ${isLow ? 'bg-red-500' : 'bg-green-500'}`}></div>
              
              <Droplet size={40} className={`mb-3 ${isLow ? 'text-red-500' : 'text-red-600'} drop-shadow-sm`} />
              
              <h3 className="text-3xl font-bold text-gray-800 mb-1">{group}</h3>
              <p className={`font-semibold text-lg mb-4 ${isLow ? 'text-red-500' : 'text-green-600'}`}>
                {stock.units_available} Units
              </p>
              
              {['ADMIN', 'DOCTOR'].includes(role) && (
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => updateStock(group, stock.units_available, -1)}
                    className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-600 transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <button 
                    onClick={() => updateStock(group, stock.units_available, 1)}
                    className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-green-100 hover:text-green-600 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
