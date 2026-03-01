import React from 'react';
import SidebarLayout from '../../layouts/SidebarLayout';
import { clientNav } from '../../config/navigation.config';
import { clientProfile } from '../../data/client.mock';
import { useLocation } from 'react-router-dom';
import { clientNav as navItems } from '../../config/navigation.config';

const getTitle = (pathname) => {
  const found = navItems.find(n => n.path === pathname);
  return found ? found.label : 'Client Portal';
};

const ClientLayout = ({ children }) => {
  const location = useLocation();
  return (
    <SidebarLayout
      navItems={clientNav}
      role="client"
      user={clientProfile}
      title={getTitle(location.pathname)}
    >
      {children}
    </SidebarLayout>
  );
};

export default ClientLayout;
