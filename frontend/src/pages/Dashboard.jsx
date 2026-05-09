import { useNavigate } from 'react-router-dom';
import { Users, Bot, FileQuestion, Wrench, Calendar, ArrowRight, Sparkles } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: 'Study Groups',
      description: 'Join subject-based groups. Chat and discuss doubts with peers.',
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
      path: '/groups',
      stats: '3 Active Groups'
    },
    {
      title: 'AI Tutor',
      description: 'Ask anything privately. No judgement, just clear explanations.',
      icon: Bot,
      color: 'bg-orange-50 text-orange-600',
      path: '/ai-tutor',
      stats: 'Always Online'
    },
    {
      title: 'Quizzes',
      description: 'Create quiz questions, challenge friends, learn from explanations.',
      icon: FileQuestion,
      color: 'bg-emerald-50 text-emerald-600',
      path: '/quizzes',
      stats: '5 Quizzes'
    },
    {
      title: 'AI Tools',
      description: 'Summarize notes and auto-generate quiz questions from material.',
      icon: Wrench,
      color: 'bg-purple-50 text-purple-600',
      path: '/tools',
      stats: 'Smart & Fast'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-dark rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="text-primary" size={24} />
            <span className="text-primary font-semibold">Welcome to StudyConnect AI</span>
          </div>
          <h2 className="text-3xl font-bold mb-3">Learn Together, Ask Freely 🤝</h2>
          <p className="text-gray-400 max-w-xl text-lg">
            Struggling with Circuit Theory or Maths? You're not alone. Join groups, ask AI privately, 
            and never feel shy about a "basic" doubt again.
          </p>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div>
        <h3 className="text-lg font-bold text-dark mb-4">Quick Access</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((feature) => (
            <div
              key={feature.title}
              onClick={() => navigate(feature.path)}
              className="card cursor-pointer group hover:-translate-y-1 transition-all duration-300"
            >
              <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
                <feature.icon size={24} />
              </div>
              <h3 className="font-bold text-dark mb-1 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-500 mb-3 leading-relaxed">{feature.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-400">{feature.stats}</span>
                <ArrowRight size={16} className="text-gray-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Study Planner CTA */}
      <div 
        onClick={() => navigate('/planner')}
        className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-6 flex items-center justify-between cursor-pointer hover:shadow-md transition-all"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white">
            <Calendar size={24} />
          </div>
          <div>
            <h3 className="font-bold text-dark">Smart Study Planner</h3>
            <p className="text-sm text-gray-500">Enter your exam date and topics. Get a personalized day-by-day plan.</p>
          </div>
        </div>
        <ArrowRight size={20} className="text-primary" />
      </div>
    </div>
  );
};

export default Dashboard;
