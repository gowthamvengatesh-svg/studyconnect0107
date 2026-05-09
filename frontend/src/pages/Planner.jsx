import { useState, useEffect } from 'react';
import api from '../services/api.js';
import { Calendar, Clock, BookOpen, Trash2, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const Planner = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    subject: '',
    examDate: '',
    topics: '',
    hoursPerDay: '4',
    difficulty: 'medium'
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await api.get('/plans');
      setPlans(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createPlan = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.post('/plans', formData);
      setPlans([res.data, ...plans]);
      setShowForm(false);
      setFormData({ subject: '', examDate: '', topics: '', hoursPerDay: '4', difficulty: 'medium' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create plan');
    } finally {
      setCreating(false);
    }
  };

  const deletePlan = async (id) => {
    if (!confirm('Delete this study plan?')) return;
    try {
      await api.delete(`/plans/${id}`);
      setPlans(plans.filter(p => p._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const getDaysUntil = (date) => {
    const diff = Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getDifficultyColor = (diff) => {
    switch(diff) {
      case 'easy': return 'bg-green-50 text-green-600 border-green-200';
      case 'medium': return 'bg-orange-50 text-orange-600 border-orange-200';
      case 'hard': return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  // Set default date to 7 days from now
  useEffect(() => {
    const today = new Date();
    today.setDate(today.getDate() + 7);
    setFormData(prev => ({ ...prev, examDate: today.toISOString().split('T')[0] }));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-dark">Study Planner</h2>
          <p className="text-gray-500 mt-1">Plan your exam preparation with AI-generated schedules</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
        >
          {showForm ? 'Cancel' : '+ New Plan'}
        </button>
      </div>

      {/* Create Plan Form */}
      {showForm && (
        <div className="card bg-gradient-to-r from-primary/5 to-transparent border-primary/20">
          <h3 className="font-bold text-dark mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-primary" />
            Create Study Plan
          </h3>
          <form onSubmit={createPlan} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                className="input-field"
                placeholder="e.g., Circuit Theory"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Exam Date</label>
              <input
                type="date"
                value={formData.examDate}
                onChange={(e) => setFormData({...formData, examDate: e.target.value})}
                className="input-field"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Topics (comma separated)
              </label>
              <input
                type="text"
                value={formData.topics}
                onChange={(e) => setFormData({...formData, topics: e.target.value})}
                className="input-field"
                placeholder="e.g., KVL, KCL, Thevenin Theorem, Norton Theorem, AC Circuits"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Hours per Day</label>
              <select
                value={formData.hoursPerDay}
                onChange={(e) => setFormData({...formData, hoursPerDay: e.target.value})}
                className="input-field"
              >
                <option value="2">2 hours</option>
                <option value="3">3 hours</option>
                <option value="4">4 hours</option>
                <option value="5">5 hours</option>
                <option value="6">6 hours</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Difficulty</label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
                className="input-field"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={creating}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {creating ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <CheckCircle size={18} />
                )}
                {creating ? 'Generating Plan...' : 'Generate Study Plan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Plans List */}
      <div className="space-y-6">
        {plans.map((plan) => {
          const daysLeft = getDaysUntil(plan.examDate);
          const isUrgent = daysLeft <= 3;
          
          return (
            <div key={plan._id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-xl font-bold text-dark">{plan.subject}</h3>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getDifficultyColor(plan.difficulty)}`}>
                      {plan.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      Exam: {new Date(plan.examDate).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {plan.hoursPerDay} hrs/day
                    </span>
                    <span className={`flex items-center gap-1 font-medium ${isUrgent ? 'text-red-500' : 'text-primary'}`}>
                      <AlertCircle size={14} />
                      {daysLeft} days left
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deletePlan(plan._id)}
                  className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {/* Schedule Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {plan.schedule.map((day, idx) => (
                  <div 
                    key={idx}
                    className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                      day.topic === 'Revision' 
                        ? 'bg-yellow-50 border-yellow-200' 
                        : day.topic === 'Mock Test'
                        ? 'bg-green-50 border-green-200'
                        : 'bg-white border-gray-100 hover:border-primary/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        day.topic === 'Revision' || day.topic === 'Mock Test'
                          ? 'bg-white'
                          : 'bg-primary/10 text-primary'
                      }`}>
                        {day.day}
                      </div>
                      <span className="text-xs font-semibold text-gray-400 uppercase">Day</span>
                    </div>
                    <p className="font-bold text-dark text-sm mb-2">{day.topic}</p>
                    <div className="space-y-1">
                      {day.theoryHours > 0 && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <BookOpen size={12} />
                          <span>{day.theoryHours}h theory</span>
                        </div>
                      )}
                      {day.practiceHours > 0 && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <CheckCircle size={12} />
                          <span>{day.practiceHours}h practice</span>
                        </div>
                      )}
                    </div>
                    {day.notes && (
                      <p className="text-xs text-gray-400 mt-2 italic">{day.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {plans.length === 0 && !showForm && (
        <div className="text-center py-16">
          <Calendar size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No study plans yet</p>
          <p className="text-sm text-gray-400 mt-1">Create your first plan to get started!</p>
          <button onClick={() => setShowForm(true)} className="btn-primary mt-4">
            Create Plan
          </button>
        </div>
      )}
    </div>
  );
};

export default Planner;
