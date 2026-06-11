import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useMemo } from 'react';

import { StatusBadge } from '../../components/badges/StatusBadge';
import { AppDataTable } from '../../components/common/AppDataTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useAuth } from '../../hooks/useAuth';
import { membersService } from '../../services/members.service';
import { referenceService } from '../../services/reference.service';
import { getErrorMessage } from '../../utils/errors';
import { useState } from 'react';
import type { Member } from '../../api/types';

export function MembersPage() {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canManage = hasPermission('members.manage');
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<number | 'all'>('all');
  const [positionFilter, setPositionFilter] = useState<number | 'all'>('all');
  const [openForm, setOpenForm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editing, setEditing] = useState<{
    id?: number;
    full_name: string;
    phone: string;
    email: string;
    department_id: number;
    position_id: number;
    status: Member['status'];
  }>({
    full_name: '',
    phone: '',
    email: '',
    department_id: 0,
    position_id: 0,
    status: 'active',
  });
  const debouncedSearch = useDebouncedValue(search, 300);
  const membersQuery = useQuery({
    queryKey: ['members', debouncedSearch],
    queryFn: () => membersService.getMembers({ search: debouncedSearch }),
  });
  const departmentsQuery = useQuery({ queryKey: ['departments'], queryFn: () => referenceService.getDepartments() });
  const positionsQuery = useQuery({ queryKey: ['positions'], queryFn: () => referenceService.getPositions() });

  const upsertMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        full_name: editing.full_name.trim(),
        phone: editing.phone.trim(),
        email: editing.email.trim() || null,
        department_id: editing.department_id,
        position_id: editing.position_id,
        status: editing.status,
      };
      if (editing.id) return membersService.updateMember(editing.id, payload);
      return membersService.createMember(payload);
    },
    onSuccess: () => {
      enqueueSnackbar(`Member ${editing.id ? 'updated' : 'created'} successfully`, { variant: 'success' });
      setOpenForm(false);
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
    onError: (error) => enqueueSnackbar(getErrorMessage(error, 'Could not save member'), { variant: 'error' }),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => membersService.deleteMember(id),
    onSuccess: () => {
      enqueueSnackbar('Member deleted', { variant: 'success' });
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });

  const rows = useMemo(
    () =>
      (membersQuery.data ?? []).filter((member) => {
        const byDepartment = departmentFilter === 'all' || member.department_id === departmentFilter;
        const byPosition = positionFilter === 'all' || member.position_id === positionFilter;
        return byDepartment && byPosition;
      }),
    [departmentFilter, membersQuery.data, positionFilter],
  );

  if (membersQuery.isLoading || departmentsQuery.isLoading || positionsQuery.isLoading) return <LoadingState label="Loading members..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Members" subtitle="Manage enrolled organization members." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <FilterBar searchValue={search} onSearchChange={setSearch} />
          <TextField
            select
            size="small"
            label="Department"
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value === 'all' ? 'all' : Number(event.target.value))}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">All</MenuItem>
            {(departmentsQuery.data ?? []).map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Position"
            value={positionFilter}
            onChange={(event) => setPositionFilter(event.target.value === 'all' ? 'all' : Number(event.target.value))}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">All</MenuItem>
            {(positionsQuery.data ?? []).map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name ?? item.title}
              </MenuItem>
            ))}
          </TextField>
          {canManage ? (
            <Button
              variant="contained"
              onClick={() => {
                setEditing({
                  full_name: '',
                  phone: '',
                  email: '',
                  department_id: departmentsQuery.data?.[0]?.id ?? 0,
                  position_id: positionsQuery.data?.[0]?.id ?? 0,
                  status: 'active',
                });
                setOpenForm(true);
              }}
            >
              Add Member
            </Button>
          ) : null}
        </Stack>
      </Paper>
      <AppDataTable
        rows={rows}
        emptyTitle="No members found"
        columns={[
          { key: 'member_code', label: 'Member Code', render: (row) => row.member_code ?? row.employee_no ?? '-' },
          { key: 'full_name', label: 'Full Name', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.full_name}</Typography> },
          { key: 'department', label: 'Department', render: (row) => row.department?.name ?? row.department?.code ?? '-' },
          { key: 'position', label: 'Position', render: (row) => row.position?.name ?? row.position?.title ?? '-' },
          { key: 'status', label: 'Status', render: (row) => <StatusBadge label={row.status ?? 'inactive'} /> },
          ...(canManage
            ? [
                {
                  key: 'actions',
                  label: 'Actions',
                  render: (row: Member) => (
                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        onClick={() => {
                          setEditing({
                            id: row.id,
                            full_name: row.full_name,
                            phone: row.phone ?? '',
                            email: row.email ?? '',
                            department_id: row.department_id,
                            position_id: row.position_id,
                            status: row.status ?? 'inactive',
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
        <DialogTitle>{editing.id ? 'Edit Member' : 'Create Member'}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ mt: 1 }}>
            <TextField label="Full Name" value={editing.full_name} onChange={(event) => setEditing((prev) => ({ ...prev, full_name: event.target.value }))} />
            <TextField label="Phone" value={editing.phone} onChange={(event) => setEditing((prev) => ({ ...prev, phone: event.target.value }))} />
            <TextField
              label="Email (optional)"
              type="email"
              value={editing.email}
              onChange={(event) => setEditing((prev) => ({ ...prev, email: event.target.value }))}
            />
            <TextField select label="Department" value={editing.department_id} onChange={(event) => setEditing((prev) => ({ ...prev, department_id: Number(event.target.value) }))}>
              {(departmentsQuery.data ?? []).map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Position" value={editing.position_id} onChange={(event) => setEditing((prev) => ({ ...prev, position_id: Number(event.target.value) }))}>
              {(positionsQuery.data ?? []).map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name ?? item.title}
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Status" value={editing.status} onChange={(event) => setEditing((prev) => ({ ...prev, status: event.target.value as Member['status'] }))}>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenForm(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!editing.full_name || !editing.phone || !editing.department_id || !editing.position_id || upsertMutation.isPending}
            onClick={() => upsertMutation.mutate()}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={deleteId !== null}
        title="Delete member"
        description="This will remove the selected member."
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId !== null) deleteMutation.mutate(deleteId);
        }}
      />
    </Stack>
  );
}
