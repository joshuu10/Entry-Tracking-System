import { Button, Paper, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';

import { PageHeader } from '../../components/layout/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import { useThemeSettings } from '../../theme/themeSettings.store';

export function SettingsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const { hasRole } = useAuth();
  const { settings, updateSettings } = useThemeSettings();
  const [local, setLocal] = useState(settings);
  const canManageTheme = hasRole('super_admin');

  return (
    <Stack spacing={2}>
      <PageHeader title="System Settings" subtitle="General system configuration and theme customization." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2}>
          <TextField size="small" label="Session Timeout (minutes)" defaultValue="60" />
          <TextField size="small" label="Default Cooldown (seconds)" defaultValue="8" />
          <TextField size="small" label="Support Email" placeholder="support@yourcompany.com" />
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={1.5}>
          <TextField
            size="small"
            label="Primary Color"
            value={local.primary}
            onChange={(event) => setLocal((prev) => ({ ...prev, primary: event.target.value }))}
            disabled={!canManageTheme}
          />
          <TextField
            size="small"
            label="Secondary Color"
            value={local.secondary}
            onChange={(event) => setLocal((prev) => ({ ...prev, secondary: event.target.value }))}
            disabled={!canManageTheme}
          />
          <TextField
            size="small"
            label="Gradient Start"
            value={local.gradientStart}
            onChange={(event) => setLocal((prev) => ({ ...prev, gradientStart: event.target.value }))}
            disabled={!canManageTheme}
          />
          <TextField
            size="small"
            label="Gradient End"
            value={local.gradientEnd}
            onChange={(event) => setLocal((prev) => ({ ...prev, gradientEnd: event.target.value }))}
            disabled={!canManageTheme}
          />
          {canManageTheme ? (
            <Button
              variant="contained"
              onClick={() => {
                updateSettings(local);
                enqueueSnackbar('Theme settings updated', { variant: 'success' });
              }}
            >
              Save Theme
            </Button>
          ) : null}
        </Stack>
      </Paper>
    </Stack>
  );
}
