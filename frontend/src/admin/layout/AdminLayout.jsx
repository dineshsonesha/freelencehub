import React from 'react';
import SidebarLayout from '../../layouts/SidebarLayout';
import { adminNav } from '../../config/navigation.config';
import { adminProfile } from '../../data/admin.mock';
import { useLocation } from 'react-router-dom';

const getTitle = (pathname) => {
  const found = adminNav.find(n => n.path === pathname);
  return found ? found.label : 'Admin Panel';
};

const AdminLayout = ({ children }) => {
  const location = useLocation();
  return (
    <SidebarLayout
      navItems={adminNav}
      role="admin"
      user={adminProfile}
      title={getTitle(location.pathname)}
    >
      {children}
    </SidebarLayout>
  );
};

export default AdminLayout;
