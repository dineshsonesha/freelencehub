import React from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import AppSidebar from '../shared/components/AppSidebar';
import TopNavbar from '../shared/components/TopNavbar';
import AIFloatChat from '../shared/components/AIFloatChat';
import { useLayout } from '../context/LayoutContext';
import { SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH, TOPBAR_HEIGHT } from '../config/theme.config';

// Supports both flat-routing (children) and nested routing (Outlet)
const SidebarLayout = ({ navItems, role, user, title, children }) => {
  const { sidebarCollapsed, mobileOpen, toggleSidebar, toggleMobile, closeMobile } = useLayout();

  return (
    <>
      <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%', bgcolor: 'background.default' }}>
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
            flex: '1 1 0',
            minWidth: 0,
            width: {
              xs: '100%',
              md: `calc(100vw - ${sidebarCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH}px)`,
            },
            maxWidth: '100%',
            display: 'flex',
            flexDirection: 'column',
            transition: 'all 0.2s ease',
          }}
        >
          <TopNavbar
            onMobileToggle={toggleMobile}
            collapsed={sidebarCollapsed}
            user={user}
            role={role}
            title={title}
          />
          <Box
            sx={{
              mt: `${TOPBAR_HEIGHT}px`,
              p: { xs: 2, sm: 3 },
              flex: 1,
              minWidth: 0,
              width: '100%',
              boxSizing: 'border-box',
              overflowX: 'hidden',
            }}
          >
            {children ?? <Outlet />}
          </Box>
        </Box>
      </Box>
      <AIFloatChat role={role} />
    </>
  );
};

export default SidebarLayout;
