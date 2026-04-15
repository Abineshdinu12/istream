import React from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Avatar,
  Box,
  Tooltip,
  useTheme,
  useMediaQuery,
  Typography,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Logout as LogoutIcon,
  NotificationsOutlined,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { toggleSidebar } from '../features/ui/uiSlice';
import { logout } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

const DRAWER_WIDTH = 240;
const DRAWER_COLLAPSED = 64;

const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const sidebarOpen = useAppSelector((s) => s.ui.sidebarOpen);
  const user = useAppSelector((s) => s.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const sidebarWidth = sidebarOpen && !isMobile ? DRAWER_WIDTH : DRAWER_COLLAPSED;

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: `calc(100% - ${isMobile ? 0 : sidebarWidth}px)`,
        ml: isMobile ? 0 : `${sidebarWidth}px`,
        transition: theme.transitions.create(['width', 'margin'], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
        background: '#FFFFFF',
        borderBottom: '1px solid #F0F0F0',
        color: '#2D2D2D',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', minHeight: '64px !important' }}>
        {/* Left Side */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton
            id="sidebar-toggle-btn"
            onClick={() => dispatch(toggleSidebar())}
            sx={{
              color: '#6C63FF',
              background: '#6C63FF12',
              borderRadius: '10px',
              width: 38,
              height: 38,
              '&:hover': { background: '#6C63FF22' },
            }}
          >
            <MenuIcon fontSize="small" />
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)',
                fontSize: '0.85rem',
                fontWeight: 700,
              }}
            >
              {user?.name?.charAt(0).toUpperCase() ?? 'U'}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography sx={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.2, color: '#2D2D2D' }}>
                {user?.name ?? 'Guest User'}
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: '#7A7A7A' }}>
                {user?.role ?? 'Employee'}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Right Side */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Notifications">
            <IconButton
              sx={{
                color: '#7A7A7A',
                background: '#F5F6FA',
                borderRadius: '10px',
                width: 38,
                height: 38,
                '&:hover': { background: '#6C63FF12', color: '#6C63FF' },
              }}
            >
              <NotificationsOutlined fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Logout">
            <IconButton
              id="logout-btn"
              onClick={handleLogout}
              sx={{
                color: '#FF5A5F',
                background: '#FF5A5F12',
                borderRadius: '10px',
                width: 38,
                height: 38,
                '&:hover': { background: '#FF5A5F22' },
              }}
            >
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
