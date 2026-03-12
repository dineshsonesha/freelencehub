import React from 'react';
import { FileQuestion } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-[80vh] flex items-center justify-center animate-fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 p-12 shadow-soft-xl text-center max-w-md w-full mx-4">
        <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner-soft">
          <FileQuestion className="w-12 h-12 text-indigo-600" />
        </div>
        <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-2">404</h1>
        <h2 className="text-2xl font-bold text-slate-800 mb-3">Page Not Found</h2>
        <p className="text-slate-500 mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved to another URL.
        </p>
        <button 
          onClick={() => navigate('/')} 
          className="w-full px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all shadow-sm hover:shadow-md"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
}
