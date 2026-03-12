import React from 'react';
import { useAuth } from '../context/AuthContext';
import ClientLayout from './ClientLayout';
import DeveloperLayout from './DeveloperLayout';
import AdminLayout from './AdminLayout';
import { Navigate } from 'react-router-dom';

export default function RoleBasedLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Render the appropriate layout based on user role
  switch (user.role) {
    case 'CLIENT':
      return <ClientLayout />;
    case 'DEVELOPER':
      return <DeveloperLayout />;
    case 'ADMIN':
      return <AdminLayout />;
    default:
      return <Navigate to="/auth" replace />;
  }
}
