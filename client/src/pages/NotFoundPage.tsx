import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] flex flex-col items-center justify-center p-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-white/95 p-1.5 flex items-center justify-center shadow-lg shadow-indigo-500/10 mb-6 overflow-hidden border border-slate-700/60">
        <img src="/logo.png" alt="AssistU Logo" className="w-full h-full object-contain rounded-xl" />
      </div>

      <h1 className="text-4xl font-extrabold mb-2">404</h1>
      <h2 className="text-xl font-semibold text-slate-300 mb-3">Page Not Found</h2>
      <p className="text-slate-400 text-sm max-w-md mb-8">
        The page you are looking for does not exist or may have been moved in a future phase.
      </p>

      <Link to="/dashboard">
        <Button variant="primary" leftIcon={<Home className="w-4 h-4" />}>
          Back to Dashboard
        </Button>
      </Link>
    </div>
  );
};
