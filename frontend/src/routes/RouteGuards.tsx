import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../api/types';
import { LoadingState } from '../components/LoadingState';
import { ROLE_HOME } from '../utils/constants';

function UnauthorizedView() {
  return (
    <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
      <Paper variant="outlined" sx={{ p: 4, maxWidth: 420 }}>
        <Stack spacing={1.5}>
          <Typography variant="h6">Access denied</Typography>
          <Typography color="text.secondary" variant="body2">
            You do not have permission to access this route with your current role.
          </Typography>
          <Button href="/reports" variant="contained">
            Go to allowed area
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}

export function ProtectedRoute() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <LoadingState label="Checking session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export function RoleGuard({ roles }: { roles: UserRole[] }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!roles.includes(user.role)) {
    return <UnauthorizedView />;
  }

  return <Outlet />;
}

export function RootRedirect() {
  const { isAuthenticated, user, isBootstrapping } = useAuth();
  if (isBootstrapping) {
    return <LoadingState label="Loading account..." />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Navigate to={ROLE_HOME[user.role]} replace />;
}
