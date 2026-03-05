import React from 'react';
import SidebarLayout from './SidebarLayout';
import { developerNav } from '../config/navigation.config';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const getTitle = (pathname) => {
  const found = developerNav.find((n) => n.path === pathname);
  return found ? found.label : 'Developer Portal';
};

const DeveloperLayout = ({ children }) => {
  const location = useLocation();
  const { user } = useAuth();
  return (
    <SidebarLayout
      navItems={developerNav}
      role="developer"
      user={user}
      title={getTitle(location.pathname)}
    >
      {children}
    </SidebarLayout>
  );
};

export default DeveloperLayout;
