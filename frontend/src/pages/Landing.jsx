import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, Bot, FileQuestion, Wrench, Calendar, ArrowRight, Star, Shield, Zap, Heart } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Users,
      title: 'Study Groups',
      desc: 'Join subject-based groups. Chat, discuss, and solve doubts together with peers.',
      color: 'bg-blue-50 text-blue-600'
    },
    {
      icon: Bot,
      title: 'AI Tutor',
      desc: 'Ask anything privately. No judgement zone — get clear, simple explanations instantly.',
      color: 'bg-orange-50 text-orange-600'
    },
    {
      icon: FileQuestion,
      title: 'Interactive Quizzes',
      desc: 'Create and take quizzes with instant feedback and detailed explanations.',
      color: 'bg-emerald-50 text-emerald-600'
    },
    {
      icon: Wrench,
      title: 'AI Tools',
      desc: 'Summarize notes and auto-generate quiz questions from your study material.',
      color: 'bg-purple-50 text-purple-600'
    },
    {
      icon: Calendar,
      title: 'Study Planner',
      desc: 'Enter your exam date and topics. Get a personalized day-by-day study schedule.',
      color: 'bg-pink-50 text-pink-600'
    },
    {
      icon: Shield,
      title: 'Safe Space',
      desc: 'No question is too basic. Learn without fear of judgement from anyone.',
      color: 'bg-teal-50 text-teal-600'
    }
  ];

  const testimonials = [
    {
      name: 'Alex Kumar',
      role: 'Electrical Engineering Student',
      text: "I was too shy to ask about KVL in class. Here, I asked the AI and got a perfect explanation. Now I help others in the Circuit Theory group!",
      rating: 5
    },
    {
      name: 'Priya Sharma',
      role: 'Computer Science Student',
      text: "The quiz feature is amazing. I create questions for Data Structures and my friends attempt them. We all learn so much faster together.",
      rating: 5
    },
    {
      name: 'Rahul Patel',
      role: 'Mechanical Engineering Student',
      text: "The study planner saved me during exams. I just entered my topics and got a perfect schedule. No more last-minute panic!",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-gray-100 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="text-primary" size={28} />
            <span className="text-xl font-bold text-dark">StudyConnect</span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/login')}
              className="text-gray-600 hover:text-dark font-medium transition-colors"
            >
              Sign In
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="btn-primary"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Zap size={16} />
            No question is too basic
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-dark mb-6 leading-tight">
            Learn Together.<br />
            <span className="text-primary">Ask Freely.</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Struggling with Circuit Theory or Maths? Join study groups, get AI help privately, 
            and never feel shy about asking a "basic" doubt again.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button 
              onClick={() => navigate('/register')}
              className="btn-primary text-lg px-8 py-4 flex items-center gap-2"
            >
              Start Learning Free
              <ArrowRight size={20} />
            </button>
            <button 
              onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
              className="btn-secondary text-lg px-8 py-4"
            >
              See Features
            </button>
          </div>
          
          {/* Stats */}
          <div className="flex items-center justify-center gap-12 mt-16">
            {[
              { value: '10K+', label: 'Students' },
              { value: '500+', label: 'Study Groups' },
              { value: '50K+', label: 'Questions Answered' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-dark">{stat.value}</p>
                <p className="text-sm text-gray-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark mb-4">Everything You Need to Study</h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              From group discussions to AI tutoring — we've built every tool a student needs.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="card hover:shadow-lg transition-all duration-300 group">
                <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                  <feature.icon size={26} />
                </div>
                <h3 className="text-xl font-bold text-dark mb-2">{feature.title}</h3>
                <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark mb-4">How It Works</h2>
            <p className="text-gray-500 text-lg">Three simple steps to start learning</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Join or Create', desc: 'Find a study group for your subject or create one. Invite friends to join.' },
              { step: '02', title: 'Ask & Discuss', desc: 'Chat with peers in groups or ask the AI tutor privately for instant help.' },
              { step: '03', title: 'Test & Plan', desc: 'Take quizzes to test knowledge and use the planner to organize your study schedule.' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="text-3xl font-bold text-primary">{item.step}</span>
                </div>
                <h3 className="text-xl font-bold text-dark mb-3">{item.title}</h3>
                <p className="text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-dark text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Loved by Students</h2>
            <p className="text-gray-400 text-lg">See what our community says</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-dark-light rounded-2xl p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => (
                    <Star key={j} size={16} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center font-bold text-sm">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-3xl p-12 border border-primary/20">
            <Heart className="text-primary mx-auto mb-6" size={48} />
            <h2 className="text-3xl md:text-4xl font-bold text-dark mb-4">
              Ready to Stop Studying Alone?
            </h2>
            <p className="text-gray-500 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of students who learn together, ask freely, and ace their exams with AI help.
            </p>
            <button 
              onClick={() => navigate('/register')}
              className="btn-primary text-lg px-8 py-4"
            >
              Create Free Account
            </button>
            <p className="text-sm text-gray-400 mt-4">No credit card required. Forever free for students.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="text-primary" size={24} />
              <span className="font-bold text-lg">StudyConnect AI</span>
            </div>
            <p className="text-gray-400 text-sm">
              Built with 💚 for students who were once too shy to ask.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
