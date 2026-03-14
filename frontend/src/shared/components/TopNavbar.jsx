import React, { useState } from 'react';
import {
  AppBar, Toolbar, IconButton, Typography, Box, Avatar, Tooltip,
  Menu, MenuItem, Badge, Chip, useTheme, Divider,
} from '@mui/material';
import {
  MenuOutlined, NotificationsOutlined, DarkModeOutlined,
  LightModeOutlined, AccountCircleOutlined, LogoutOutlined,
  SettingsOutlined,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH } from '../../config/theme.config';
import { useAppTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';

const getUserAvatar = (user) => user?.profilePicture || user?.avatar || '';

const TopNavbar = ({ onMobileToggle, collapsed, user, role, title }) => {
  const theme = useTheme();
  const { mode, toggleTheme } = useAppTheme();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const { unreadCount, items, markAllRead, connected } = useNotifications();

  const roleColors = { client: '#6366f1', developer: '#10b981', admin: '#f59e0b' };
  const accent = roleColors[role] || '#6366f1';

  const settingsPath = `/${role}/settings`;
  const profilePath  = `/${role}/profile`;

  const notifications = items;

  const formatTime = (value) => {
    if (!value) return 'just now';
    const deltaMs = Date.now() - new Date(value).getTime();
    const mins = Math.max(1, Math.floor(deltaMs / 60000));
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { md: `calc(100% - ${collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH}px)` },
        ml:    { md: `${collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH}px` },
        bgcolor: 'background.paper',
        borderBottom: `1px solid ${theme.palette.divider}`,
        borderRadius: 0,
        transition: 'width 0.2s ease, margin 0.2s ease',
        zIndex: theme.zIndex.drawer - 1,
      }}
    >
      <Toolbar sx={{ minHeight: 64, px: { xs: 2, sm: 3 } }}>
        <IconButton
          onClick={onMobileToggle}
          sx={{ mr: 1, display: { md: 'none' }, color: 'text.primary' }}
        >
          <MenuOutlined />
        </IconButton>

        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', flexGrow: 1 }}>
          {title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Theme toggle */}
          <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
            <IconButton onClick={toggleTheme} size="small" sx={{ color: 'text.secondary' }}>
              {mode === 'dark'
                ? <LightModeOutlined fontSize="small" />
                : <DarkModeOutlined  fontSize="small" />
              }
            </IconButton>
          </Tooltip>

          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton
              size="small"
              sx={{ color: 'text.secondary' }}
              onClick={(e) => {
                setNotifAnchor(e.currentTarget);
                markAllRead();
              }}
            >
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsOutlined fontSize="small" />
              </Badge>
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={notifAnchor}
            open={Boolean(notifAnchor)}
            onClose={() => setNotifAnchor(null)}
            disableScrollLock
            PaperProps={{ sx: { width: 320, mt: 1.5 } }}
          >
            <Box
              sx={{
                px: 2,
                py: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <Typography variant="subtitle2" fontWeight={700}>Notifications</Typography>
              <Typography variant="caption" color={connected ? 'success.main' : 'text.secondary'}>
                {connected ? 'Live' : 'Reconnecting...'}
              </Typography>
            </Box>
            <Divider />
            {notifications.length === 0 ? (
              <MenuItem disabled>
                <Typography variant="body2" color="text.secondary">No notifications yet</Typography>
              </MenuItem>
            ) : notifications.slice(0, 10).map((n) => (
              <MenuItem key={n.id || n._id} sx={{ py: 1.5, alignItems: 'flex-start', opacity: n.read || n.isRead ? 0.7 : 1 }}>
                <Box sx={{ width: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                    <Typography
                      variant="body2"
                      fontWeight={n.read || n.isRead ? 500 : 700}
                      sx={{ pr: 1, flex: 1, minWidth: 0 }}
                    >
                      {n.title}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        whiteSpace: 'nowrap',
                        mt: 0.25,
                        color: theme.palette.mode === 'dark' ? 'grey.400' : 'text.disabled',
                      }}
                    >
                      {formatTime(n.createdAt)}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">{n.message}</Typography>
                </Box>
              </MenuItem>
            ))}
          </Menu>

          {/* Account menu */}
          <Tooltip title="Account">
            <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 0.5 }}>
              <Avatar
                src={getUserAvatar(user)}
                sx={{ width: 34, height: 34, border: `2px solid ${accent}` }}
              />
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            disableScrollLock
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{ sx: { width: 220, mt: 1.5, mr: 1.5, borderRadius: 2, boxShadow: 3 } }}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" fontWeight={700} noWrap>{user?.name}</Typography>
              <Chip
                label={role}
                size="small"
                sx={{
                  bgcolor: accent, color: '#fff', fontSize: 10,
                  height: 18, mt: 0.5, textTransform: 'capitalize',
                }}
              />
            </Box>
            <Divider />
            {role !== 'admin' && (
              <MenuItem onClick={() => { navigate(profilePath); setAnchorEl(null); }}>
                <AccountCircleOutlined fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} />
                <Typography variant="body2">My Profile</Typography>
              </MenuItem>
            )}
            <MenuItem onClick={() => { navigate(settingsPath); setAnchorEl(null); }}>
              <SettingsOutlined fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} />
              <Typography variant="body2">Settings</Typography>
            </MenuItem>
            <Divider />
            <MenuItem onClick={() => { navigate('/auth'); setAnchorEl(null); }}>
              <LogoutOutlined fontSize="small" sx={{ mr: 1.5, color: 'error.main' }} />
              <Typography variant="body2" color="error">Sign Out</Typography>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default TopNavbar;
