import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Badge,
  Avatar,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications,
  Message,
  Dashboard,
  Work,
  Person,
  Logout,
  Code,
  Search,
  PostAdd,
  Folder,
  ShoppingCart,
  Store
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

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
    <>
      <AppBar position="sticky">
        <Toolbar>
          {isMobile && (
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => setDrawerOpen(true)}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          
          <Typography variant="h6" component="div" sx={{ flexGrow: 0, mr: 4 }}>
            <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
              <Code sx={{ mr: 1, verticalAlign: 'middle' }} />
              FreelanceHub
            </Link>
          </Typography>

          {!isMobile && (
            <Box sx={{ flexGrow: 1, display: 'flex', gap: 2 }}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  color="inherit"
                  component={Link}
                  to={item.path}
                  sx={{
                    borderBottom: location.pathname === item.path ? '2px solid white' : 'none'
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}

          {isMobile && <Box sx={{ flexGrow: 1 }} />}

          <IconButton color="inherit">
            <Badge badgeContent={0} color="error">
              <Notifications />
            </Badge>
          </IconButton>

          <IconButton onClick={handleMenu} sx={{ ml: 1 }}>
            <Avatar sx={{ width: 32, height: 32 }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            <MenuItem onClick={() => { navigate('/profile'); handleClose(); }}>
              <Person sx={{ mr: 1 }} /> Profile
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <Logout sx={{ mr: 1 }} /> Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Box sx={{ width: 250 }}>
          <List>
            {navItems.map((item) => (
              <ListItem
                button="true"
                key={item.path}
                component={Link}
                to={item.path}
                onClick={() => setDrawerOpen(false)}
                selected={location.pathname === item.path}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
