import MenuIcon from '@mui/icons-material/Menu';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuOpenOutlinedIcon from '@mui/icons-material/MenuOpenOutlined';
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';
import { APP_NAME, ROLE_LABELS } from '../../utils/constants';
import { getInitials } from '../../utils/format';
import { NAV_ITEMS } from '../../routes/navigation';

const DRAWER_WIDTH = 250;

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const routes = NAV_ITEMS.filter((item) => {
    if (!user || !item.roles.includes(user.role)) {
      return false;
    }
    if (!item.permissions?.length) {
      return true;
    }
    return item.permissions.every((permission) => user.permissions.includes(permission));
  });

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Stack spacing={1.5} sx={{ p: 2, alignItems: 'center' }}>
        <Box
          component="img"
          src="/branding/logo.png"
          alt={`${APP_NAME} logo`}
          sx={{ width: 120, maxWidth: '100%', maxHeight: 48, objectFit: 'contain' }}
        />
      </Stack>
      <Divider />
      <List sx={{ px: 1, py: 1.5 }}>
        {routes.map((item) => (
          <ListItemButton
            key={item.path}
            component={NavLink}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            selected={location.pathname.startsWith(item.path)}
            sx={{
              mb: 0.5,
              borderRadius: 2,
              color: 'text.secondary',
              '& .MuiListItemIcon-root': { color: 'inherit' },
              '&.Mui-selected': {
                color: 'primary.main',
                bgcolor: 'rgba(29, 78, 216, 0.1)',
                '& .MuiListItemIcon-root': { color: 'primary.main' },
              },
              '&:hover': {
                bgcolor: 'action.hover',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <item.icon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ mt: 'auto', px: 1, pb: 1.5 }}>
        <Divider sx={{ mb: 1 }} />
        <ListItemButton
          onClick={() => {
            setMobileOpen(false);
            void logout();
          }}
          sx={{
            borderRadius: 2,
            color: 'text.secondary',
            '& .MuiListItemIcon-root': { color: 'inherit' },
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        color="inherit"
        sx={{
          borderBottom: '1px solid',
          borderColor: isMobile ? 'divider' : 'transparent',
          bgcolor: isMobile ? 'background.paper' : 'transparent',
          boxShadow: 'none',
          zIndex: isMobile ? theme.zIndex.drawer + 1 : theme.zIndex.appBar,
          width: isMobile ? '100%' : `calc(100% - ${desktopOpen ? DRAWER_WIDTH : 0}px)`,
          ml: isMobile ? 0 : `${desktopOpen ? DRAWER_WIDTH : 0}px`,
          transition: theme.transitions.create(['width', 'margin-left'], {
            duration: theme.transitions.duration.shorter,
          }),
        }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            sx={{ mr: 1, color: isMobile ? 'text.primary' : 'common.white' }}
            onClick={() => {
              if (isMobile) {
                setMobileOpen((prev) => !prev);
                return;
              }
              setDesktopOpen((prev) => !prev);
            }}
          >
            {isMobile ? <MenuIcon /> : <MenuOpenOutlinedIcon />}
          </IconButton>
          {isMobile ? null : (
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'common.white' }}>
              {APP_NAME}
            </Typography>
          )}
          {isMobile ? (
            <IconButton edge="start" sx={{ mr: 1, display: 'none' }} onClick={() => setMobileOpen((prev) => !prev)}>
              <MenuIcon />
            </IconButton>
          ) : null}
          <Box sx={{ flexGrow: 1 }} />
          {user ? (
            <Stack
              component={Link}
              to="/profile"
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                textDecoration: 'none',
                color: 'inherit',
                borderRadius: 2,
                px: 0.5,
                py: 0.25,
                '&:hover': { bgcolor: isMobile ? 'action.hover' : 'rgba(255,255,255,0.12)' },
              }}
            >
              <Avatar sx={{ bgcolor: 'primary.main' }}>{getInitials(user.name)}</Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: isMobile ? 'text.primary' : 'common.white' }}>
                  {user.name}
                </Typography>
                <Typography variant="caption" sx={{ color: isMobile ? 'text.secondary' : 'rgba(255,255,255,0.8)' }}>
                  {ROLE_LABELS[user.role]}
                </Typography>
              </Box>
            </Stack>
          ) : null}
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: desktopOpen ? DRAWER_WIDTH : 0 }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isMobile ? 'temporary' : 'persistent'}
          open={isMobile ? mobileOpen : desktopOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: 'divider',
              top: 0,
              height: '100%',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          mt: '64px',
          p: { xs: 2, md: 3 },
          width: '100%',
          transition: theme.transitions.create(['margin-left'], { duration: theme.transitions.duration.shorter }),
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
