import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Divider,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useEffect, useState, type ReactNode } from 'react';

import { PageHeader } from '../../components/layout/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/auth.service';
import { ROLE_LABELS } from '../../utils/constants';
import { formatDateTime, getInitials } from '../../utils/format';
import { getErrorMessage, getValidationErrors } from '../../utils/errors';

function SectionTitle({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 2.5 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 36,
          height: 36,
          borderRadius: 1.5,
          bgcolor: 'rgba(29, 78, 216, 0.08)',
          color: 'primary.main',
        }}
      >
        {icon}
      </Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
        {title}
      </Typography>
    </Stack>
  );
}

export function ProfilePage() {
  const { user, updateSessionUser } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [profileError, setProfileError] = useState<string | null>(null);

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setProfileForm({
      name: user.name,
      email: user.email,
      phone: user.phone ?? '',
    });
  }, [user]);

  const profileMutation = useMutation({
    mutationFn: () =>
      authService.updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim() || null,
      }),
    onSuccess: (updatedUser) => {
      setProfileError(null);
      updateSessionUser(updatedUser);
      enqueueSnackbar('Profile updated', { variant: 'success' });
    },
    onError: (error) => {
      const validation = getValidationErrors(error);
      const message = validation.length ? validation.join(' ') : getErrorMessage(error, 'Could not update profile');
      setProfileError(message);
      enqueueSnackbar(message, { variant: 'error' });
    },
  });

  const passwordMutation = useMutation({
    mutationFn: () => authService.updatePassword(passwordForm),
    onSuccess: () => {
      setPasswordError(null);
      setPasswordForm({ current_password: '', password: '', password_confirmation: '' });
      enqueueSnackbar('Password changed successfully', { variant: 'success' });
    },
    onError: (error) => {
      const validation = getValidationErrors(error);
      const message = validation.length ? validation.join(' ') : getErrorMessage(error, 'Could not change password');
      setPasswordError(message);
      enqueueSnackbar(message, { variant: 'error' });
    },
  });

  if (!user) {
    return null;
  }

  const roleLabel = user.role_label ?? ROLE_LABELS[user.role];

  return (
    <Stack spacing={2.5}>
      <PageHeader title="My Profile" subtitle={`Manage your account details and password (${roleLabel}).`} />

      <Paper
        variant="outlined"
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            px: { xs: 2, md: 3 },
            py: 2.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'rgba(29, 78, 216, 0.04)',
          }}
        >
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontSize: '1.25rem' }}>
              {getInitials(user.name)}
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                {user.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                {roleLabel}
                {user.last_login_at ? ` · Last login ${formatDateTime(user.last_login_at)}` : null}
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Grid container>
          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{
              p: { xs: 2, md: 3 },
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <SectionTitle icon={<PersonOutlineOutlinedIcon fontSize="small" />} title="Profile information" />

            {profileError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                {profileError}
              </Alert>
            ) : null}

            <Stack spacing={2} sx={{ flex: 1 }}>
              <TextField
                label="Full name"
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                required
                fullWidth
                size="small"
              />
              <TextField
                label="Email"
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                required
                fullWidth
                size="small"
              />
              <TextField
                label="Phone"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                fullWidth
                size="small"
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Role"
                  value={roleLabel}
                  disabled
                  fullWidth
                  size="small"
                  helperText="Assigned by admin"
                />
                <TextField
                  label="Status"
                  value={user.active ? 'Active' : 'Inactive'}
                  disabled
                  fullWidth
                  size="small"
                />
              </Stack>
            </Stack>

            <Button
              variant="contained"
              sx={{ mt: 3, alignSelf: 'flex-start', minWidth: 140 }}
              onClick={() => profileMutation.mutate()}
              disabled={profileMutation.isPending}
            >
              {profileMutation.isPending ? 'Saving...' : 'Save profile'}
            </Button>
          </Grid>

          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{
              p: { xs: 2, md: 3 },
              display: 'flex',
              flexDirection: 'column',
              borderLeft: { md: '1px solid' },
              borderColor: { md: 'divider' },
              bgcolor: { md: 'rgba(0, 0, 0, 0.015)' },
            }}
          >
            <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 2 }}>
              <Divider />
            </Box>

            <SectionTitle icon={<LockOutlinedIcon fontSize="small" />} title="Change password" />

            {passwordError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                {passwordError}
              </Alert>
            ) : null}

            <Stack spacing={2} sx={{ flex: 1 }}>
              <TextField
                label="Current password"
                type="password"
                value={passwordForm.current_password}
                onChange={(e) => setPasswordForm((p) => ({ ...p, current_password: e.target.value }))}
                required
                fullWidth
                size="small"
                autoComplete="current-password"
              />
              <TextField
                label="New password"
                type="password"
                value={passwordForm.password}
                onChange={(e) => setPasswordForm((p) => ({ ...p, password: e.target.value }))}
                required
                fullWidth
                size="small"
                helperText="At least 8 characters"
                autoComplete="new-password"
              />
              <TextField
                label="Confirm new password"
                type="password"
                value={passwordForm.password_confirmation}
                onChange={(e) => setPasswordForm((p) => ({ ...p, password_confirmation: e.target.value }))}
                required
                fullWidth
                size="small"
                autoComplete="new-password"
              />
            </Stack>

            <Button
              variant="outlined"
              sx={{ mt: 3, alignSelf: 'flex-start', minWidth: 160 }}
              onClick={() => passwordMutation.mutate()}
              disabled={passwordMutation.isPending}
            >
              {passwordMutation.isPending ? 'Updating...' : 'Update password'}
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Stack>
  );
}
