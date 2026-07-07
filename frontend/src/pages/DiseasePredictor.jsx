import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Brain, Stethoscope, AlertTriangle, ArrowRight } from 'lucide-react';

export default function DiseasePredictor() {
  const { token } = useContext(AuthContext);
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const symptomList = symptoms.split(',').map(s => s.trim());
      const res = await axios.post('http://localhost:8000/predict-disease', { symptoms: symptomList }, { headers: { Authorization: `Bearer ${token}` } });
      setResult(res.data);
    } catch (err) { 
      console.error(err); 
      setError(err.response?.data?.detail || "An error occurred while analyzing symptoms.");
    }
    setLoading(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto mt-10">
      <div className="bg-gradient-to-br from-indigo-900 to-blue-900 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 text-white/5">
          <Brain size={250} />
        </div>
        
        <div className="relative z-10">
          <h2 className="text-4xl font-extrabold mb-4 flex items-center gap-3">
            <Brain className="text-blue-300" size={40} /> AI Symptom Checker
          </h2>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl">
            Describe your symptoms separated by commas. Our advanced AI will analyze them and predict potential conditions, as well as recommend a specialist to see.
          </p>

          <form onSubmit={handlePredict} className="bg-white/10 p-2 rounded-xl backdrop-blur-md flex gap-2 border border-white/20">
            <input 
              type="text" 
              value={symptoms} 
              onChange={e => setSymptoms(e.target.value)} 
              placeholder="e.g. fever, chest pain, nausea..."
              className="flex-1 bg-transparent border-none text-white placeholder-blue-200/50 px-4 py-3 outline-none text-lg"
            />
            <button 
              type="submit" 
              disabled={loading}
              className="bg-white text-indigo-900 px-8 rounded-lg font-bold hover:bg-blue-50 transition-colors flex items-center gap-2"
            >
              {loading ? 'Analyzing...' : 'Analyze'} <ArrowRight size={18} />
            </button>
          </form>

          {error && (
            <div className="mt-6 bg-red-500/20 border border-red-500/50 text-red-100 p-4 rounded-xl flex items-center gap-3">
              <AlertTriangle size={20} />
              <p>{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-8 bg-white text-gray-800 rounded-2xl p-6 shadow-xl animate-fade-in-up">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 p-4 rounded-full text-blue-600">
                  <Stethoscope size={32} />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">AI Prediction</h3>
                  <p className="text-2xl font-bold text-gray-800 mb-2">{result.prediction}</p>
                  
                  <div className="flex items-center gap-6 mt-4 pb-4 border-b border-gray-100">
                    <div>
                      <p className="text-xs text-gray-500 font-bold uppercase">Confidence Score</p>
                      <p className={`text-xl font-bold ${result.confidence_score > 80 ? 'text-green-600' : 'text-yellow-600'}`}>
                        {result.confidence_score}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-bold uppercase">Recommended Specialist</p>
                      <p className="text-xl font-bold text-gray-800">{result.recommended_specialist}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-start gap-2 text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
                    <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                    <p>{result.disclaimer}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
