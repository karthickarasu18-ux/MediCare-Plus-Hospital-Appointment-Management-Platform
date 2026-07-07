import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Star, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';

export default function PatientReviews() {
  const { token } = useContext(AuthContext);
  const [doctors, setDoctors] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [docsRes, reviewsRes] = await Promise.all([
        axios.get('http://localhost:8000/doctors/'),
        axios.get('http://localhost:8000/extras/reviews/me', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setDoctors(docsRes.data);
      setMyReviews(reviewsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDoctorId) return setError('Please select a doctor.');
    setLoading(true);
    setMessage('');
    setError('');
    
    try {
      await axios.post('http://localhost:8000/extras/reviews', {
        doctor_id: parseInt(selectedDoctorId),
        rating: parseInt(rating),
        comment: comment
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Review submitted successfully!');
      setSelectedDoctorId('');
      setRating(5);
      setComment('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit review');
    }
    setLoading(false);
  };

  const renderStars = (num) => {
    return Array(5).fill(0).map((_, i) => (
      <Star key={i} size={16} className={i < num ? "text-yellow-400 fill-current" : "text-gray-300"} />
    ));
  };

  return (
    <div className="max-w-5xl mx-auto mt-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <Star className="text-yellow-500" size={32} />
          My Reviews & Ratings
        </h2>
        <p className="text-gray-500 mt-2">Rate your doctors and share your feedback.</p>
      </div>

      {message && <div className="p-4 mb-6 bg-green-50 text-green-700 rounded-lg flex items-center gap-2"><CheckCircle size={20}/> {message}</div>}
      {error && <div className="p-4 mb-6 bg-red-50 text-red-700 rounded-lg flex items-center gap-2"><AlertCircle size={20}/> {error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Submit Review Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sticky top-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <MessageSquare size={20} className="text-primary"/> Write a Review
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Doctor</label>
                <select required value={selectedDoctorId} onChange={e => setSelectedDoctorId(e.target.value)} className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-primary bg-gray-50">
                  <option value="">-- Choose Doctor --</option>
                  {doctors.map(doc => (
                    <option key={doc.id} value={doc.id}>Dr. {doc.full_name} {doc.specialization ? `(${doc.specialization})` : ''}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rating (1-5)</label>
                <input type="range" min="1" max="5" required value={rating} onChange={e => setRating(e.target.value)} className="w-full accent-primary" />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1 (Poor)</span>
                  <span><span className="font-bold text-lg text-yellow-500">{rating}</span> Stars</span>
                  <span>5 (Excellent)</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
                <textarea required rows="4" value={comment} onChange={e => setComment(e.target.value)} className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-primary bg-gray-50" placeholder="Describe your experience..."></textarea>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition-colors">
                {loading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>

        {/* Review History */}
        <div className="lg:col-span-2">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">My Past Reviews</h3>
          
          <div className="space-y-4">
            {myReviews.length === 0 ? (
              <div className="bg-white p-8 text-center text-gray-500 rounded-xl shadow-sm border border-gray-100">
                You haven't submitted any reviews yet.
              </div>
            ) : (
              myReviews.map(review => {
                const doc = doctors.find(d => d.id === review.doctor_id);
                return (
                  <div key={review.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-gray-800 text-lg">Dr. {doc ? doc.full_name : 'Unknown Doctor'}</h4>
                        <p className="text-xs text-gray-500">{new Date(review.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-1 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                        {renderStars(review.rating)}
                      </div>
                    </div>
                    <p className="text-gray-700 italic border-l-4 border-primary pl-4 bg-gray-50 p-3 rounded-r-lg">"{review.comment}"</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
