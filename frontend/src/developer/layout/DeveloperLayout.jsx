import React from 'react';
import SidebarLayout from '../../layouts/SidebarLayout';
import { developerNav } from '../../config/navigation.config';
import { developerProfile } from '../../data/developer.mock';
import { useLocation } from 'react-router-dom';

const getTitle = (pathname) => {
  const found = developerNav.find(n => n.path === pathname);
  return found ? found.label : 'Developer Portal';
};

const DeveloperLayout = ({ children }) => {
  const location = useLocation();
  return (
    <SidebarLayout
      navItems={developerNav}
      role="developer"
      user={developerProfile}
      title={getTitle(location.pathname)}
    >
      {children}
    </SidebarLayout>
  );
};

export default DeveloperLayout;
