import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Star, MessageSquare, CheckCircle } from 'lucide-react';

export default function Feedback() {
  const { token } = useContext(AuthContext);
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('http://localhost:8000/final/feedback', {
        rating,
        comments
      }, { headers: { Authorization: `Bearer ${token}` } });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert("Failed to submit feedback.");
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center bg-white p-12 rounded-2xl shadow-sm border border-gray-100">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Thank You!</h2>
        <p className="text-gray-500 text-lg">Your feedback helps us improve our healthcare services. We appreciate your time.</p>
        <button onClick={() => window.history.back()} className="mt-8 bg-gray-100 hover:bg-gray-200 text-gray-800 px-6 py-2 rounded-lg font-medium transition-colors">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-12 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-8 text-white text-center">
        <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-90" />
        <h2 className="text-3xl font-bold">Patient Feedback</h2>
        <p className="mt-2 text-orange-100">Rate your experience at MediCare Plus</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        <div>
          <label className="block text-center text-lg font-bold text-gray-700 mb-4">How would you rate your overall experience?</label>
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`transition-all transform hover:scale-110 focus:outline-none ${rating >= star ? 'text-amber-400' : 'text-gray-200'}`}
              >
                <Star className="w-12 h-12 fill-current" />
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Additional Comments</label>
          <textarea 
            rows="5"
            required
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Tell us what you liked or what we can improve..."
            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all resize-none text-gray-800"
          ></textarea>
        </div>
        
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-bold py-4 rounded-xl shadow-lg shadow-amber-500/30 transition-all transform hover:-translate-y-0.5"
        >
          {loading ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
}
