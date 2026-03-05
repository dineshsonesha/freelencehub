import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Box,
  Typography,
  Avatar,
  Divider,
  IconButton,
  Toolbar
} from '@mui/material';
import {
  Dashboard,
  Work,
  Person,
  Logout,
  Code,
  Search,
  PostAdd,
  Folder,
  ShoppingCart,
  Store,
  Message
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const drawerWidth = 260;

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavItems = () => {
    if (!user) return [];

    switch (user.role) {
      case 'client':
        return [
          { label: 'Dashboard', icon: <Dashboard />, path: '/client/dashboard' },
          { label: 'Post Job', icon: <PostAdd />, path: '/client/post-job' },
          { label: 'My Jobs', icon: <Work />, path: '/client/my-jobs' },
          { label: 'Find Developers', icon: <Search />, path: '/client/find-developers' },
          { label: 'Marketplace', icon: <Store />, path: '/marketplace' },
          { label: 'Messages', icon: <Message />, path: '/messages' }
        ];
      case 'developer':
        return [
          { label: 'Dashboard', icon: <Dashboard />, path: '/developer/dashboard' },
          { label: 'Find Jobs', icon: <Search />, path: '/developer/find-jobs' },
          { label: 'My Projects', icon: <Folder />, path: '/developer/my-projects' },
          { label: 'Add Project', icon: <PostAdd />, path: '/developer/add-project' },
          { label: 'Marketplace', icon: <Store />, path: '/marketplace' },
          { label: 'Sell Project', icon: <ShoppingCart />, path: '/developer/sell-project' },
          { label: 'My Listings', icon: <Work />, path: '/developer/marketplace-manage' },
          { label: 'Messages', icon: <Message />, path: '/messages' }
        ];
      case 'admin':
        return [
          { label: 'Dashboard', icon: <Dashboard />, path: '/admin/dashboard' },
          { label: 'Manage Users', icon: <Person />, path: '/admin/users' },
          { label: 'Manage Messages', icon: <Message />, path: '/admin/messages' }
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: '#1976d2',
          color: 'white'
        }
      }}
    >
      <Toolbar
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
          py: 2
        }}
      >
        <Code sx={{ mr: 1 }} />
        <Typography variant="h6" noWrap component="div">
          FreelanceHub
        </Typography>
      </Toolbar>

      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />

      {/* User Profile Section */}
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Avatar
          sx={{
            width: 64,
            height: 64,
            mx: 'auto',
            mb: 1,
            bgcolor: 'rgba(255, 255, 255, 0.2)'
          }}
        >
          {user?.name?.charAt(0)?.toUpperCase()}
        </Avatar>
        <Typography variant="subtitle1" sx={{ fontWeight: 'medium' }}>
          {user?.name}
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.8 }}>
          {user?.role?.toUpperCase()}
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />

      {/* Navigation Items */}
      <List sx={{ flexGrow: 1, px: 1, py: 2 }}>
        {navItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              component={Link}
              to={item.path}
              selected={location.pathname === item.path}
              sx={{
                borderRadius: 1,
                '&.Mui-selected': {
                  backgroundColor: 'rgba(255, 255, 255, 0.16)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.24)'
                  }
                },
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.08)'
                }
              }}
            >
              <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '0.95rem'
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />

      {/* Profile & Logout */}
      <List sx={{ px: 1, py: 1 }}>
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => navigate('/profile')}
            sx={{
              borderRadius: 1,
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.08)'
              }
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
              <Person />
            </ListItemIcon>
            <ListItemText primary="Profile" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton
            onClick={handleLogout}
            sx={{
              borderRadius: 1,
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.08)'
              }
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
              <Logout />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
    </Drawer>
  );
};

export default Sidebar;
