import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useSnackbar } from 'notistack';

import { StatusBadge } from '../../components/badges/StatusBadge';
import { AppDataTable } from '../../components/common/AppDataTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useAuth } from '../../hooks/useAuth';
import type { ScanSettings } from '../../api/types';
import { membersService } from '../../services/members.service';
import { referenceService } from '../../services/reference.service';
import { scanService } from '../../services/scan.service';

export function ScanPointsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canManagePoints = hasPermission('scan_points.manage');
  const canManageSettings = hasPermission('scan_settings.manage');
  const [search, setSearch] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editing, setEditing] = useState<{ id?: number; name: string; description: string; status: 'active' | 'inactive' }>({
    name: '',
    description: '',
    status: 'active',
  });
  const [dailyLimit, setDailyLimit] = useState('400');
  const [openLimitForm, setOpenLimitForm] = useState(false);
  const [limitForm, setLimitForm] = useState<{
    id?: number;
    limit_type: 'global' | 'department' | 'position' | 'member';
    daily_scan_limit: number;
    department_id: number | null;
    position_id: number | null;
    member_id: number | null;
  }>({
    limit_type: 'global',
    daily_scan_limit: 400,
    department_id: null,
    position_id: null,
    member_id: null,
  });
  const debouncedSearch = useDebouncedValue(search, 300);
  const scanPointsQuery = useQuery({
    queryKey: ['scanPoints'],
    queryFn: () => referenceService.getScanPoints(),
  });
  const settingsQuery = useQuery({
    queryKey: ['scan-settings'],
    queryFn: () => scanService.getSettings(),
  });
  const departmentsQuery = useQuery({
    queryKey: ['scan-limit-departments'],
    queryFn: () => referenceService.getDepartments(),
  });
  const positionsQuery = useQuery({
    queryKey: ['scan-limit-positions'],
    queryFn: () => referenceService.getPositions(),
  });
  const membersQuery = useQuery({
    queryKey: ['scan-limit-members'],
    queryFn: () => membersService.getMembers(),
  });

  const rows = (scanPointsQuery.data ?? []).filter((scanPoint) =>
    scanPoint.name.toLowerCase().includes(debouncedSearch.toLowerCase()),
  );

  const globalSetting = (settingsQuery.data ?? []).find((item) => item.limit_type === 'global');

  useEffect(() => {
    if (globalSetting?.daily_scan_limit) {
      setDailyLimit(String(globalSetting.daily_scan_limit));
    }
  }, [globalSetting?.daily_scan_limit]);

  const upsertMutation = useMutation({
    mutationFn: async () => {
      const payload = { name: editing.name.trim(), description: editing.description.trim(), status: editing.status };
      if (editing.id) return referenceService.updateScanPoint(editing.id, payload);
      return referenceService.createScanPoint(payload);
    },
    onSuccess: () => {
      enqueueSnackbar(`Scan point ${editing.id ? 'updated' : 'created'} successfully`, { variant: 'success' });
      setOpenForm(false);
      setEditing({ name: '', description: '', status: 'active' });
      queryClient.invalidateQueries({ queryKey: ['scanPoints'] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => referenceService.deleteScanPoint(id),
    onSuccess: () => {
      enqueueSnackbar('Scan point deleted', { variant: 'success' });
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['scanPoints'] });
    },
  });
  const settingMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        limit_type: limitForm.limit_type,
        daily_scan_limit: Number(limitForm.daily_scan_limit),
        department_id: limitForm.limit_type === 'department' ? limitForm.department_id : null,
        position_id: limitForm.limit_type === 'position' ? limitForm.position_id : null,
        member_id: limitForm.limit_type === 'member' ? limitForm.member_id : null,
      };
      if (limitForm.id) return scanService.updateSetting(limitForm.id, payload);
      return scanService.createSetting(payload);
    },
    onSuccess: () => {
      enqueueSnackbar('Scan limit settings saved', { variant: 'success' });
      setOpenLimitForm(false);
      queryClient.invalidateQueries({ queryKey: ['scan-settings'] });
    },
  });
  const deleteLimitMutation = useMutation({
    mutationFn: (id: number) => scanService.deleteSetting(id),
    onSuccess: () => {
      enqueueSnackbar('Scan limit deleted', { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['scan-settings'] });
    },
  });

  if (scanPointsQuery.isLoading || settingsQuery.isLoading || departmentsQuery.isLoading || positionsQuery.isLoading || membersQuery.isLoading) return <LoadingState label="Loading scan points..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Scan Points" subtitle="Manage scanner locations." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <FilterBar searchValue={search} onSearchChange={setSearch} />
          {canManagePoints ? (
            <Button
              variant="contained"
              onClick={() => {
                setEditing({ name: '', description: '', status: 'active' });
                setOpenForm(true);
              }}
            >
              Add Scan Point
            </Button>
          ) : null}
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>
          Scan Limits
        </Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
          <TextField
            type="number"
            label="Daily scan limit"
            value={dailyLimit}
            onChange={(event) => setDailyLimit(event.target.value)}
          />
          {canManageSettings ? (
            <Button
              variant="contained"
              disabled={settingMutation.isPending || Number(dailyLimit) < 1}
              onClick={() => {
                setLimitForm({
                  limit_type: 'global',
                  daily_scan_limit: Number(dailyLimit),
                  department_id: null,
                  position_id: null,
                  member_id: null,
                });
                setOpenLimitForm(true);
              }}
            >
              Add Limit Rule
            </Button>
          ) : null}
        </Stack>
        <Stack sx={{ mt: 2 }}>
          <AppDataTable
            rows={settingsQuery.data ?? []}
            emptyTitle="No limit rules found"
            columns={[
              { key: 'type', label: 'Type', render: (row) => row.limit_type },
              {
                key: 'scope',
                label: 'Scope',
                render: (row) => {
                  if (row.limit_type === 'department') {
                    return departmentsQuery.data?.find((item) => item.id === row.department_id)?.name ?? '-';
                  }
                  if (row.limit_type === 'position') {
                    return positionsQuery.data?.find((item) => item.id === row.position_id)?.name ?? '-';
                  }
                  if (row.limit_type === 'member') {
                    return membersQuery.data?.find((item) => item.id === row.member_id)?.full_name ?? '-';
                  }
                  return 'All';
                },
              },
              { key: 'limit', label: 'Daily Limit', render: (row) => row.daily_scan_limit.toString() },
              ...(canManageSettings
                ? [
                    {
                      key: 'actions',
                      label: 'Actions',
                      render: (row: ScanSettings) => (
                        <Stack direction="row" spacing={1}>
                          <Button
                            size="small"
                            onClick={() => {
                              setLimitForm({
                                id: row.id,
                                limit_type: row.limit_type,
                                daily_scan_limit: row.daily_scan_limit,
                                department_id: row.department_id ?? null,
                                position_id: row.position_id ?? null,
                                member_id: row.member_id ?? null,
                              });
                              setOpenLimitForm(true);
                            }}
                          >
                            Edit
                          </Button>
                          <Button size="small" color="error" onClick={() => deleteLimitMutation.mutate(row.id)}>
                            Delete
                          </Button>
                        </Stack>
                      ),
                    },
                  ]
                : []),
            ]}
          />
        </Stack>
      </Paper>
      <AppDataTable
        rows={rows}
        emptyTitle="No scan points found"
        columns={[
          { key: 'name', label: 'Scan Point', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
          { key: 'description', label: 'Description', render: (row) => row.description ?? '-' },
          { key: 'status', label: 'Status', render: (row) => <StatusBadge label={row.status ?? (row.active ? 'active' : 'inactive')} /> },
          ...(canManagePoints
            ? [
                {
                  key: 'actions',
                  label: 'Actions',
                  render: (row: (typeof rows)[number]) => (
                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        onClick={() => {
                          setEditing({
                            id: row.id,
                            name: row.name,
                            description: row.description ?? '',
                            status: row.status ?? (row.active ? 'active' : 'inactive'),
                          });
                          setOpenForm(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button size="small" color="error" onClick={() => setDeleteId(row.id)}>
                        Delete
                      </Button>
                    </Stack>
                  ),
                },
              ]
            : []),
        ]}
      />
      <Dialog open={openForm} onClose={() => setOpenForm(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing.id ? 'Edit Scan Point' : 'New Scan Point'}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ mt: 1 }}>
            <TextField label="Name" value={editing.name} onChange={(event) => setEditing((prev) => ({ ...prev, name: event.target.value }))} />
            <TextField label="Description" multiline minRows={2} value={editing.description} onChange={(event) => setEditing((prev) => ({ ...prev, description: event.target.value }))} />
            <TextField select label="Status" value={editing.status} onChange={(event) => setEditing((prev) => ({ ...prev, status: event.target.value as 'active' | 'inactive' }))}>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenForm(false)}>Cancel</Button>
          <Button variant="contained" disabled={!editing.name.trim() || upsertMutation.isPending} onClick={() => upsertMutation.mutate()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={deleteId !== null}
        title="Delete scan point"
        description="This will remove the selected scan point."
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId !== null) deleteMutation.mutate(deleteId);
        }}
      />
      <Dialog open={openLimitForm} onClose={() => setOpenLimitForm(false)} fullWidth maxWidth="sm">
        <DialogTitle>{limitForm.id ? 'Edit Scan Limit Rule' : 'New Scan Limit Rule'}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ mt: 1 }}>
            <TextField
              select
              label="Limit Type"
              value={limitForm.limit_type}
              onChange={(event) =>
                setLimitForm((prev) => ({
                  ...prev,
                  limit_type: event.target.value as 'global' | 'department' | 'position' | 'member',
                  department_id: null,
                  position_id: null,
                  member_id: null,
                }))
              }
            >
              <MenuItem value="global">Global</MenuItem>
              <MenuItem value="department">Department</MenuItem>
              <MenuItem value="position">Position</MenuItem>
              <MenuItem value="member">Member</MenuItem>
            </TextField>
            {limitForm.limit_type === 'department' ? (
              <TextField
                select
                label="Department"
                value={limitForm.department_id ?? ''}
                onChange={(event) => setLimitForm((prev) => ({ ...prev, department_id: Number(event.target.value) }))}
              >
                {(departmentsQuery.data ?? []).map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </TextField>
            ) : null}
            {limitForm.limit_type === 'position' ? (
              <TextField
                select
                label="Position"
                value={limitForm.position_id ?? ''}
                onChange={(event) => setLimitForm((prev) => ({ ...prev, position_id: Number(event.target.value) }))}
              >
                {(positionsQuery.data ?? []).map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name ?? item.title}
                  </MenuItem>
                ))}
              </TextField>
            ) : null}
            {limitForm.limit_type === 'member' ? (
              <TextField
                select
                label="Member"
                value={limitForm.member_id ?? ''}
                onChange={(event) => setLimitForm((prev) => ({ ...prev, member_id: Number(event.target.value) }))}
              >
                {(membersQuery.data ?? []).map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.full_name}
                  </MenuItem>
                ))}
              </TextField>
            ) : null}
            <TextField
              type="number"
              label="Daily Scan Limit"
              value={limitForm.daily_scan_limit}
              onChange={(event) => setLimitForm((prev) => ({ ...prev, daily_scan_limit: Number(event.target.value) }))}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenLimitForm(false)}>Cancel</Button>
          <Button variant="contained" disabled={!limitForm.daily_scan_limit || settingMutation.isPending} onClick={() => settingMutation.mutate()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
