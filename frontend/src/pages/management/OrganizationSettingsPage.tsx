import { Alert, Button, MenuItem, Paper, Stack, Tab, Tabs, TextField } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';

import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import { settingsService } from '../../services/settings.service';
import { getErrorMessage, getValidationErrors } from '../../utils/errors';
import { DepartmentsPage } from './DepartmentsPage';
import { PositionsPage } from './PositionsPage';
import { ScanPointsPage } from './ScanPointsPage';

export function OrganizationSettingsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canManage = hasPermission('organization_settings.manage');
  const [tab, setTab] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    org_name: '',
    org_code: '',
    contact_email: '',
    contact_phone: '',
    address: '',
    timezone: 'Africa/Dar_es_Salaam',
  });

  const settingsQuery = useQuery({
    queryKey: ['organization-settings'],
    queryFn: () => settingsService.getOrganization(),
  });

  useEffect(() => {
    const data = settingsQuery.data;
    if (!data) return;
    setForm({
      org_name: data.org_name ?? '',
      org_code: data.org_code ?? '',
      contact_email: data.contact_email ?? '',
      contact_phone: data.contact_phone ?? '',
      address: data.address ?? '',
      timezone: data.timezone ?? 'Africa/Dar_es_Salaam',
    });
  }, [settingsQuery.data]);

  const saveMutation = useMutation({
    mutationFn: () => settingsService.updateOrganization(form),
    onSuccess: () => {
      setFormError(null);
      enqueueSnackbar('Organization settings saved', { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['organization-settings'] });
    },
    onError: (error) => {
      const validation = getValidationErrors(error);
      const message = validation.length ? validation.join(' ') : getErrorMessage(error, 'Could not save organization settings');
      setFormError(message);
      enqueueSnackbar(message, { variant: 'error' });
    },
  });

  if (settingsQuery.isLoading) return <LoadingState label="Loading organization settings..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Organization Settings" subtitle="Organization profile and structural configuration." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2}>
          {formError ? <Alert severity="error">{formError}</Alert> : null}
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              fullWidth
              size="small"
              label="Organization Name"
              required
              value={form.org_name}
              onChange={(event) => setForm((prev) => ({ ...prev, org_name: event.target.value }))}
            />
            <TextField
              fullWidth
              size="small"
              label="Organization Code"
              value={form.org_code}
              onChange={(event) => setForm((prev) => ({ ...prev, org_code: event.target.value }))}
            />
          </Stack>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              fullWidth
              size="small"
              label="Contact Email (optional)"
              type="email"
              value={form.contact_email}
              onChange={(event) => setForm((prev) => ({ ...prev, contact_email: event.target.value }))}
            />
            <TextField
              fullWidth
              size="small"
              label="Contact Phone"
              value={form.contact_phone}
              onChange={(event) => setForm((prev) => ({ ...prev, contact_phone: event.target.value }))}
            />
          </Stack>
          <TextField
            fullWidth
            size="small"
            label="Address"
            value={form.address}
            onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
          />
          <TextField
            fullWidth
            size="small"
            select
            label="Timezone"
            value={form.timezone}
            onChange={(event) => setForm((prev) => ({ ...prev, timezone: event.target.value }))}
          >
            <MenuItem value="Africa/Dar_es_Salaam">Africa/Dar es Salaam</MenuItem>
            <MenuItem value="Africa/Nairobi">Africa/Nairobi</MenuItem>
            <MenuItem value="UTC">UTC</MenuItem>
            <MenuItem value="Africa/Cairo">Africa/Cairo</MenuItem>
            <MenuItem value="Asia/Dubai">Asia/Dubai</MenuItem>
          </TextField>
          {canManage ? (
            <Button
              variant="contained"
              disabled={!form.org_name.trim() || saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              Save Organization Settings
            </Button>
          ) : null}
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: 1 }}>
        <Tabs value={tab} onChange={(_, next) => setTab(next)} variant="scrollable" scrollButtons="auto">
          <Tab label="Departments" />
          <Tab label="Positions" />
          <Tab label="Scanning Points" />
        </Tabs>
      </Paper>
      {tab === 0 ? <DepartmentsPage /> : null}
      {tab === 1 ? <PositionsPage /> : null}
      {tab === 2 ? <ScanPointsPage /> : null}
    </Stack>
  );
}
