import React from 'react';
import { Box } from '@mui/material';
import AppSidebar from '../shared/components/AppSidebar';
import TopNavbar from '../shared/components/TopNavbar';
import AIFloatChat from '../shared/components/AIFloatChat';
import { useLayout } from '../context/LayoutContext';
import { SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH, TOPBAR_HEIGHT } from '../config/theme.config';

const SidebarLayout = ({ navItems, role, user, title, children }) => {
  const { sidebarCollapsed, mobileOpen, toggleSidebar, toggleMobile, closeMobile } = useLayout();

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppSidebar
        navItems={navItems}
        role={role}
        user={user}
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
        mobileOpen={mobileOpen}
        onClose={closeMobile}
      />

      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          transition: 'width 0.2s ease',
          overflow: 'hidden',
        }}
      >
        <TopNavbar
          onMobileToggle={toggleMobile}
          collapsed={sidebarCollapsed}
          user={user}
          role={role}
          title={title}
        />
        <Box sx={{ mt: `${TOPBAR_HEIGHT}px`, p: { xs: 2, sm: 3 }, maxWidth: '100%' }}>
          {children}
        </Box>
      </Box>
      <AIFloatChat role={role} />
    </Box>
  );
};

export default SidebarLayout;
