import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Home, Users, Bot, FileQuestion, Wrench, Calendar, BookOpen, User, Menu, X, PenTool } from 'lucide-react';
import { useState } from 'react';

const Sidebar = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/groups', label: 'Study Groups', icon: Users },
    { path: '/ai-tutor', label: 'AI Tutor', icon: Bot },
    { path: '/quizzes', label: 'Quizzes', icon: FileQuestion },
    { path: '/tools', label: 'AI Tools', icon: Wrench },
    { path: '/whiteboard', label: 'Whiteboard', icon: PenTool },
    { path: '/planner', label: 'Study Planner', icon: Calendar },
    { path: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 md:hidden w-10 h-10 bg-dark text-white rounded-xl flex items-center justify-center shadow-lg"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-0 h-full w-64 bg-dark text-white flex flex-col z-40
        transition-transform duration-300 ease-in-out
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-dark-light">
          <div className="flex items-center gap-3">
            <BookOpen className="text-primary" size={28} />
            <span className="text-xl font-bold">StudyConnect</span>
          </div>
        </div>
        
        <nav className="flex-1 py-4 overflow-y-auto">
          <div className="px-4 mb-2 text-xs uppercase text-gray-400 font-semibold tracking-wider">
            Menu
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-6 py-3 mx-2 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-dark-light text-primary border-l-4 border-primary' 
                    : 'text-gray-300 hover:bg-dark-light hover:text-white'
                }`
              }
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        
        {/* User Mini Profile */}
        <div className="p-4 border-t border-dark-light">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center font-bold text-sm">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
          <div className="bg-dark-light rounded-xl p-3">
            <p className="text-xs text-gray-400 mb-1">No question is too basic</p>
            <p className="text-sm font-medium text-primary">Ask freely, learn together 💚</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
