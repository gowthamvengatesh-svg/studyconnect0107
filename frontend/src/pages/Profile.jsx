import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { User, Mail, Calendar, BookOpen, Award, Edit3, Save, X } from 'lucide-react';
import api from '../services/api.js';

const Profile = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const [realStats, setRealStats] = useState({
    groups: 0,
    quizzes: 0,
    plans: 0,
    activities: []
  });

  useEffect(() => {
    const fetchRealData = async () => {
      try {
        const [groupsRes, plansRes, quizzesRes] = await Promise.all([
          api.get('/groups'),
          api.get('/plans'),
          api.get('/quizzes')
        ]);
        
        // Filter for user
        const myGroups = groupsRes.data.filter(g => g.members.some(m => m._id === user?._id));
        const myPlans = plansRes.data; 
        const myCreatedQuizzes = quizzesRes.data.filter(q => q.creator?._id === user?._id);

        let dynamicActivities = [];
        myGroups.slice(0, 2).forEach(g => {
          dynamicActivities.push({ action: 'Joined study group:', target: g.name, time: 'Recently', icon: g.icon || '📚' });
        });
        myPlans.slice(0, 2).forEach(p => {
          dynamicActivities.push({ action: 'Generated plan for:', target: p.subject, time: 'Recently', icon: '📅' });
        });
        myCreatedQuizzes.slice(0, 2).forEach(q => {
          dynamicActivities.push({ action: 'Created a new quiz:', target: q.title, time: 'Recently', icon: '📝' });
        });

        if (dynamicActivities.length === 0) {
           dynamicActivities.push({ action: 'Account created!', target: 'Welcome to StudyConnect', time: 'Just now', icon: '👋' });
        }

        setRealStats({
          groups: myGroups.length,
          plans: myPlans.length,
          quizzes: myCreatedQuizzes.length,
          activities: dynamicActivities
        });
      } catch (error) {
        console.error("Failed to load real data", error);
      }
    };
    if (user) fetchRealData();
  }, [user]);

  const stats = [
    { label: 'Groups Joined', value: realStats.groups, icon: BookOpen, color: 'bg-blue-50 text-blue-600' },
    { label: 'Quizzes Created', value: realStats.quizzes, icon: Award, color: 'bg-orange-50 text-orange-600' },
    { label: 'Study Plans', value: realStats.plans, icon: Calendar, color: 'bg-green-50 text-green-600' },
    { label: 'Platform Status', value: 'Active', icon: User, color: 'bg-purple-50 text-purple-600' },
  ];

  const handleSave = () => {
    addToast('Profile updated successfully!', 'success');
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="card bg-gradient-to-r from-dark to-dark-light text-white">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 bg-primary rounded-2xl flex items-center justify-center text-3xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {isEditing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-white text-xl font-bold outline-none focus:border-primary"
                />
              ) : (
                <h2 className="text-2xl font-bold">{user?.name}</h2>
              )}
              
              {isEditing ? (
                <div className="flex gap-2">
                  <button onClick={handleSave} className="p-2 bg-primary rounded-lg hover:bg-primary-dark transition-colors">
                    <Save size={16} />
                  </button>
                  <button onClick={() => setIsEditing(false)} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <Edit3 size={16} />
                </button>
              )}
            </div>
            
            <div className="flex items-center gap-4 text-gray-300">
              <span className="flex items-center gap-1.5">
                <Mail size={14} />
                {user?.email}
              </span>
              <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full capitalize">
                {user?.role || 'Student'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card text-center">
            <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
              <stat.icon size={22} />
            </div>
            <p className="text-2xl font-bold text-dark">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Activity Section */}
      <div className="card">
        <h3 className="font-bold text-dark mb-4 flex items-center gap-2">
          <BookOpen size={20} className="text-primary" />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {realStats.activities.map((activity, idx) => (
            <div key={idx} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
              <span className="text-2xl">{activity.icon}</span>
              <div className="flex-1">
                <p className="text-sm text-dark">
                  <span className="font-medium">{activity.action}</span>{' '}
                  <span className="text-primary font-semibold">{activity.target}</span>
                </p>
                <p className="text-xs text-gray-400">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
