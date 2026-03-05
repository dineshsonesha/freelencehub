import React from 'react';
import SidebarLayout from './SidebarLayout';
import { adminNav } from '../config/navigation.config';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const getTitle = (pathname) => {
  const found = adminNav.find((n) => n.path === pathname);
  return found ? found.label : 'Admin Panel';
};

const AdminLayout = ({ children }) => {
  const location = useLocation();
  const { user } = useAuth();
  return (
    <SidebarLayout
      navItems={adminNav}
      role="admin"
      user={user}
      title={getTitle(location.pathname)}
    >
      {children}
    </SidebarLayout>
  );
};

export default AdminLayout;
