import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Collapse,
  Tooltip,
  Typography,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  People as PeopleIcon,
  ExpandLess,
  ExpandMore,
  GridView as GridViewIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { setSidebar } from '../features/ui/uiSlice';

const DRAWER_WIDTH = 240;
const DRAWER_COLLAPSED = 64;

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  {
    id: 'employee-management',
    label: 'Employee Management',
    icon: <PeopleIcon />,
    children: [
      { id: 'employee-master', label: 'Employee Master List', icon: <GridViewIcon />, path: '/employee-master' },
    ],
  },
];

const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const sidebarOpen = useAppSelector((s) => s.ui.sidebarOpen);
  const [expandedItems, setExpandedItems] = useState<string[]>(['employee-management']);

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const drawerWidth = sidebarOpen ? DRAWER_WIDTH : DRAWER_COLLAPSED;

  const handleNavClick = (path?: string) => {
    if (path) {
      navigate(path);
      if (isMobile) dispatch(setSidebar(false));
    }
  };

  const isActive = (path?: string) => path && location.pathname === path;

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #1A1740 0%, #2D2A6E 100%)',
        overflowX: 'hidden',
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          px: sidebarOpen ? 2.5 : 1.5,
          gap: 1.5,
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          flexShrink: 0,
          transition: 'padding 0.3s',
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 15px rgba(108,99,255,0.4)',
          }}
        >
          <Typography sx={{ fontWeight: 800, color: 'white', fontSize: '0.9rem' }}>
            iS
          </Typography>
        </Box>
        {sidebarOpen && (
          <Box>
            <Typography
              noWrap
              sx={{
                fontWeight: 700,
                fontSize: '0.9rem',
                color: 'white',
                lineHeight: 1.2,
              }}
            >
              iStreams
            </Typography>
            <Typography noWrap sx={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)' }}>
              ERP Solutions
            </Typography>
          </Box>
        )}
      </Box>

      {/* Nav Items */}
      <List sx={{ flex: 1, pt: 1.5, px: sidebarOpen ? 1 : 0.5 }}>
        {navItems.map((item) => {
          const isExpanded = expandedItems.includes(item.id);

          return (
            <React.Fragment key={item.id}>
              <Tooltip
                title={!sidebarOpen ? item.label : ''}
                placement="right"
                arrow
              >
                <ListItemButton
                  id={`nav-${item.id}`}
                  onClick={() => {
                    if (item.children) {
                      if (sidebarOpen) toggleExpand(item.id);
                    } else {
                      handleNavClick(item.path);
                    }
                  }}
                  sx={{
                    borderRadius: '10px',
                    mb: 0.5,
                    minHeight: 46,
                    px: sidebarOpen ? 1.5 : 1,
                    justifyContent: sidebarOpen ? 'initial' : 'center',
                    color: 'rgba(255,255,255,0.65)',
                    '&:hover': {
                      background: 'rgba(108,99,255,0.2)',
                      color: '#fff',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: sidebarOpen ? 1.5 : 'auto',
                      justifyContent: 'center',
                      color: 'inherit',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {sidebarOpen && (
                    <ListItemText
                      disableTypography
                      primary={
                        <Typography noWrap sx={{ fontSize: '0.82rem', fontWeight: 600 }}>
                          {item.label}
                        </Typography>
                      }
                    />
                  )}
                  {sidebarOpen && item.children && (
                    isExpanded ? <ExpandLess sx={{ fontSize: 18, color: 'rgba(255,255,255,0.4)' }} /> : <ExpandMore sx={{ fontSize: 18, color: 'rgba(255,255,255,0.4)' }} />
                  )}
                </ListItemButton>
              </Tooltip>

              {/* Children */}
              {item.children && sidebarOpen && (
                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                  <List disablePadding sx={{ pl: 1.5 }}>
                    {item.children.map((child) => (
                      <Tooltip
                        key={child.id}
                        title={!sidebarOpen ? child.label : ''}
                        placement="right"
                        arrow
                      >
                        <ListItemButton
                          id={`nav-${child.id}`}
                          onClick={() => handleNavClick(child.path)}
                          sx={{
                            borderRadius: '10px',
                            mb: 0.3,
                            minHeight: 40,
                            px: 1.5,
                            background: isActive(child.path)
                              ? 'linear-gradient(135deg, #6C63FF, #8E7CFF)'
                              : 'transparent',
                            color: isActive(child.path) ? '#fff' : 'rgba(255,255,255,0.55)',
                            boxShadow: isActive(child.path) ? '0 4px 12px rgba(108,99,255,0.35)' : 'none',
                            '&:hover': {
                              background: isActive(child.path)
                                ? 'linear-gradient(135deg, #6C63FF, #8E7CFF)'
                                : 'rgba(108,99,255,0.15)',
                              color: '#fff',
                            },
                          }}
                        >
                          <ListItemIcon
                            sx={{
                              minWidth: 0,
                              mr: 1.5,
                              color: 'inherit',
                            }}
                          >
                            {React.cloneElement(child.icon as React.ReactElement<{ sx?: object }>, { sx: { fontSize: 18 } })}
                          </ListItemIcon>
                          <ListItemText
                            disableTypography
                            primary={
                              <Typography noWrap sx={{ fontSize: '0.78rem', fontWeight: isActive(child.path) ? 600 : 500 }}>
                                {child.label}
                              </Typography>
                            }
                          />
                        </ListItemButton>
                      </Tooltip>
                    ))}
                  </List>
                </Collapse>
              )}

              {/* Collapsed children — show as icons only */}
              {item.children && !sidebarOpen && (
                <List disablePadding>
                  {item.children.map((child) => (
                    <Tooltip
                      key={child.id}
                      title={child.label}
                      placement="right"
                      arrow
                    >
                      <ListItemButton
                        id={`nav-collapsed-${child.id}`}
                        onClick={() => handleNavClick(child.path)}
                        sx={{
                          borderRadius: '10px',
                          mb: 0.3,
                          minHeight: 40,
                          px: 1,
                          justifyContent: 'center',
                          background: isActive(child.path)
                            ? 'linear-gradient(135deg, #6C63FF, #8E7CFF)'
                            : 'transparent',
                          color: isActive(child.path) ? '#fff' : 'rgba(255,255,255,0.55)',
                          '&:hover': { background: 'rgba(108,99,255,0.2)', color: '#fff' },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 0, color: 'inherit', justifyContent: 'center' }}>
                          {React.cloneElement(child.icon as React.ReactElement<{ sx?: object }>, { sx: { fontSize: 18 } })}
                        </ListItemIcon>
                      </ListItemButton>
                    </Tooltip>
                  ))}
                </List>
              )}

              <Divider sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.06)' }} />
            </React.Fragment>
          );
        })}
      </List>

      {/* Footer */}
      {sidebarOpen && (
        <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <Typography sx={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>
            iStreams © 2026 v1.0.0
          </Typography>
        </Box>
      )}
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'permanent'}
      open={isMobile ? sidebarOpen : true}
      onClose={() => dispatch(setSidebar(false))}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          overflowX: 'hidden',
          border: 'none',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: 300,
          }),
          boxSizing: 'border-box',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
