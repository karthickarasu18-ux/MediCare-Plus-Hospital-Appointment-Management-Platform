import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search, User, UserCheck, Building, X, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function GlobalSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ patients: [], doctors: [], departments: [] });
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const searchRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.length >= 2) {
        setLoading(true);
        try {
          // You could pass auth token if global search is protected, but let's assume it's open or you have token
          const res = await axios.get(`http://localhost:8000/extras/search?q=${query}`);
          setResults(res.data);
          setIsOpen(true);
        } catch (error) {
          console.error("Search failed", error);
        }
        setLoading(false);
      } else {
        setResults({ patients: [], doctors: [], departments: [] });
        setIsOpen(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelectResult = (type, item) => {
    setIsOpen(false);
    setQuery('');
    
    // Smart routing based on what was clicked
    if (type === 'Patient') {
      // Pass state so the ManageRecords component can pre-select this patient
      navigate('/records', { state: { preSelectPatientId: item.id } });
    } else if (type === 'Doctor') {
      // You could navigate to doctor profile, or doctor list filtered by name
      navigate('/doctors');
    } else if (type === 'Department') {
      navigate('/admin/departments');
    }
  };

  const hasResults = results.patients.length > 0 || results.doctors.length > 0 || results.departments.length > 0;

  return (
    <div className="relative w-full max-w-md" ref={searchRef}>
      <div className="relative flex items-center w-full h-12 rounded-full focus-within:shadow-lg bg-white border border-gray-200 overflow-hidden transition-shadow">
        <div className="grid place-items-center h-full w-12 text-gray-400">
          <Search size={20} />
        </div>

        <input
          className="peer h-full w-full outline-none text-sm text-gray-700 pr-2 bg-transparent"
          type="text"
          id="search"
          placeholder="Search patients, doctors, departments..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if(query.length >= 2) setIsOpen(true); }}
        />
        
        {loading && (
          <div className="absolute right-4 text-primary animate-spin">
            <Loader2 size={18} />
          </div>
        )}
        
        {query && !loading && (
          <button onClick={() => setQuery('')} className="absolute right-4 text-gray-400 hover:text-gray-600">
            <X size={18} />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
          {!hasResults && query.length >= 2 && !loading ? (
            <div className="p-4 text-center text-sm text-gray-500">No results found for "{query}"</div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              
              {/* Patients Section */}
              {results.patients.length > 0 && (
                <div>
                  <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">Patients</div>
                  {results.patients.map(p => (
                    <div 
                      key={p.id} 
                      onClick={() => handleSelectResult('Patient', p)}
                      className="px-4 py-3 flex items-center gap-3 hover:bg-blue-50 cursor-pointer border-b border-gray-50 last:border-0"
                    >
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><User size={16}/></div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{p.name}</p>
                        <p className="text-xs text-gray-500">ID: #{p.id}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Doctors Section */}
              {results.doctors.length > 0 && (
                <div>
                  <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider border-t border-gray-100">Doctors</div>
                  {results.doctors.map(d => (
                    <div 
                      key={d.id} 
                      onClick={() => handleSelectResult('Doctor', d)}
                      className="px-4 py-3 flex items-center gap-3 hover:bg-green-50 cursor-pointer border-b border-gray-50 last:border-0"
                    >
                      <div className="p-2 bg-green-100 text-green-600 rounded-lg"><UserCheck size={16}/></div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">Dr. {d.name}</p>
                        <p className="text-xs text-gray-500">{d.specialization}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Departments Section */}
              {results.departments.length > 0 && (
                <div>
                  <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider border-t border-gray-100">Departments</div>
                  {results.departments.map(dep => (
                    <div 
                      key={dep.id} 
                      onClick={() => handleSelectResult('Department', dep)}
                      className="px-4 py-3 flex items-center gap-3 hover:bg-purple-50 cursor-pointer border-b border-gray-50 last:border-0"
                    >
                      <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Building size={16}/></div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{dep.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}
        </div>
      )}
    </div>
  );
}
