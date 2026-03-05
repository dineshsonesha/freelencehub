import React from 'react';
import SidebarLayout from './SidebarLayout';
import { clientNav } from '../config/navigation.config';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const getTitle = (pathname) => {
  const found = clientNav.find((n) => n.path === pathname);
  return found ? found.label : 'Client Portal';
};

const ClientLayout = ({ children }) => {
  const location = useLocation();
  const { user } = useAuth();
  return (
    <SidebarLayout
      navItems={clientNav}
      role="client"
      user={user}
      title={getTitle(location.pathname)}
    >
      {children}
    </SidebarLayout>
  );
};

export default ClientLayout;
