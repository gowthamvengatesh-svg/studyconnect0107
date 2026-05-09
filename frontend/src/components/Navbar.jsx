import { useAuth } from '../context/AuthContext.jsx';
import { LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
      <h1 className="text-xl font-bold text-dark">StudyConnect AI</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500 hidden sm:block">Welcome back, {user?.name}!</span>
        <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm">
          {user?.name?.charAt(0)?.toUpperCase() || <User size={18} />}
        </div>
        <button 
          onClick={logout}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
