import { Link } from 'react-router-dom';
import { Home, SearchX } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <SearchX size={40} className="text-gray-400" />
        </div>
        <h1 className="text-6xl font-bold text-dark mb-2">404</h1>
        <h2 className="text-xl font-semibold text-gray-600 mb-2">Page Not Found</h2>
        <p className="text-gray-400 mb-8 max-w-sm mx-auto">
          Oops! The page you're looking for doesn't exist. Maybe you took a wrong turn in your study journey?
        </p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <Home size={18} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
