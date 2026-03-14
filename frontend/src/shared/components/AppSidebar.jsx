import React from 'react';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Tooltip,
  Divider,
  Badge,
  Avatar,
  IconButton,
  useTheme,
} from '@mui/material';
import { ChevronLeft, ChevronRight, LogoutOutlined } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH } from '../../config/theme.config';

const getUserAvatar = (user) => user?.profilePicture || user?.avatar || '';

const AppSidebar = ({ navItems, role, collapsed, onToggle, mobileOpen, onClose, user }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const roleColors = {
    client: '#6366f1',
    developer: '#10b981',
    admin: '#f59e0b',
  };
  const accent = roleColors[role] || '#6366f1';

  const buildContent = (isCollapsed) => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: 'background.paper',
        borderRight: `1px solid ${theme.palette.divider}`,
        overflow: 'hidden',
      }}
    >
      {/* Brand header */}
      <Box
        sx={{
          minHeight: 64,
          display: 'flex',
          alignItems: 'center',
          px: isCollapsed ? 1 : 2.5,
          justifyContent: isCollapsed ? 'center' : 'space-between',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        {!isCollapsed && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                background: `linear-gradient(135deg, ${accent}, ${accent}cc)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: 13 }}>F</Typography>
            </Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, letterSpacing: '-0.3px' }}>
              FreelanceHub
            </Typography>
          </Box>
        )}
        <IconButton
          onClick={onToggle}
          size="small"
          sx={{ color: 'text.secondary', display: { xs: 'none', md: 'flex' } }}
        >
          {isCollapsed ? <ChevronRight fontSize="small" /> : <ChevronLeft fontSize="small" />}
        </IconButton>
      </Box>

      {/* Nav items */}
      <List
        sx={{
          flex: 1,
          overflow: 'auto',
          px: isCollapsed ? 0.5 : 1.5,
          py: 1.5,
          '&::-webkit-scrollbar': { width: 4 },
          '&::-webkit-scrollbar-thumb': { borderRadius: 2, bgcolor: 'divider' },
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          return (
            <Tooltip key={item.path} title={isCollapsed ? item.label : ''} placement="right">
              <ListItemButton
                onClick={() => {
                  navigate(item.path);
                  onClose && onClose();
                }}
                sx={{
                  borderRadius: '8px',
                  mb: 0.5,
                  minHeight: 42,
                  px: isCollapsed ? 1 : 1.5,
                  justifyContent: isCollapsed ? 'center' : 'flex-start',
                  bgcolor: active ? `${accent}18` : 'transparent',
                  color: active ? accent : 'text.secondary',
                  '&:hover': { bgcolor: active ? `${accent}25` : `${accent}10` },
                  transition: 'all 0.15s',
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: isCollapsed ? 0 : 36,
                    color: active ? accent : 'text.secondary',
                    justifyContent: 'center',
                  }}
                >
                  <Badge
                    badgeContent={item.badge}
                    color="error"
                    variant="dot"
                    invisible={!item.badge}
                  >
                    <Icon sx={{ fontSize: 20 }} />
                  </Badge>
                </ListItemIcon>
                {!isCollapsed && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      variant: 'body2',
                      fontWeight: active ? 700 : 500,
                      noWrap: true,
                    }}
                  />
                )}
                {!isCollapsed && item.badge > 0 && (
                  <Box
                    sx={{
                      ml: 'auto',
                      bgcolor: accent,
                      color: '#fff',
                      borderRadius: '10px',
                      px: 0.8,
                      py: 0.1,
                      fontSize: 10,
                      fontWeight: 700,
                      minWidth: 18,
                      textAlign: 'center',
                    }}
                  >
                    {item.badge}
                  </Box>
                )}
              </ListItemButton>
            </Tooltip>
          );
        })}
      </List>

      <Divider />

      {/* User footer */}
      {!isCollapsed && user && (
        <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar src={getUserAvatar(user)} sx={{ width: 36, height: 36, flexShrink: 0 }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" fontWeight={700} noWrap>
              {user.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
              {user.email}
            </Typography>
          </Box>
          <Tooltip title="Sign Out" placement="top">
            <IconButton
              size="small"
              onClick={() => navigate('/auth')}
              sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}
            >
              <LogoutOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )}
      {isCollapsed && user && (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1.25, gap: 0.75 }}>
          <Tooltip title={user.name} placement="right">
            <Avatar src={getUserAvatar(user)} sx={{ width: 34, height: 34 }} />
          </Tooltip>
          <Tooltip title="Sign Out" placement="right">
            <IconButton
              size="small"
              onClick={() => navigate('/auth')}
              sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}
            >
              <LogoutOutlined sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>
      )}
    </Box>
  );

  const desktopContent = buildContent(collapsed);
  const mobileContent = buildContent(false);

  return (
    <>
      {/* Desktop sidebar */}
      <Box
        component="nav"
        sx={{
          width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH,
          flexShrink: 0,
          display: { xs: 'none', md: 'block' },
          transition: 'width 0.2s ease',
        }}
      >
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            height: '100vh',
            width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH,
            transition: 'width 0.2s ease',
            zIndex: 1200,
          }}
        >
          {desktopContent}
        </Box>
      </Box>

      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH },
        }}
      >
        {mobileContent}
      </Drawer>
    </>
  );
};

export default AppSidebar;
