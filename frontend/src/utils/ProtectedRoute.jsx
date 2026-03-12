import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"/>
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  const role = (user?.role || '').toString().toUpperCase();

  // Phone verification gate
  const needsPhoneCompletion =
    (role === 'CLIENT' || role === 'DEVELOPER') &&
    (!user?.phone || !user?.phoneVerified);

  if (needsPhoneCompletion && location.pathname !== '/complete-profile') {
    return <Navigate to="/complete-profile" replace />;
  }

  if (!needsPhoneCompletion && location.pathname === '/complete-profile') {
    return <Navigate to={role === 'DEVELOPER' ? '/dashboard/freelancer' : '/dashboard/client'} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) return <Navigate to="/auth" replace />;
  return children;
}
