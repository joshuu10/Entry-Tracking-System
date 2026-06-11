import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';

import { StatusBadge } from '../../components/badges/StatusBadge';
import { AppDataTable } from '../../components/common/AppDataTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useAuth } from '../../hooks/useAuth';
import { usersService } from '../../services/users.service';
import { useState } from 'react';
import type { UserRecord } from '../../api/types';

export function UsersPage() {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canManage = hasPermission('users.manage');
  const [search, setSearch] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editing, setEditing] = useState<{
    id?: number;
    name: string;
    email: string;
    phone: string;
    role: 'super_admin' | 'admin' | 'accountant';
    status: 'active' | 'inactive';
    password: string;
  }>({ name: '', email: '', phone: '', role: 'admin', status: 'active', password: '' });
  const debouncedSearch = useDebouncedValue(search, 300);
  const usersQuery = useQuery({
    queryKey: ['users', debouncedSearch],
    queryFn: () => usersService.getUsers(debouncedSearch),
  });

  const upsertMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: editing.name.trim(),
        email: editing.email.trim(),
        phone: editing.phone.trim() || undefined,
        role: editing.role,
        status: editing.status,
        ...(editing.password ? { password: editing.password } : {}),
      };
      if (editing.id) return usersService.updateUser(editing.id, payload);
      return usersService.createUser({ ...payload, password: editing.password || 'ChangeMe123!' });
    },
    onSuccess: () => {
      enqueueSnackbar(`User ${editing.id ? 'updated' : 'created'} successfully`, { variant: 'success' });
      setOpenForm(false);
      setEditing({ name: '', email: '', phone: '', role: 'admin', status: 'active', password: '' });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => usersService.deleteUser(id),
    onSuccess: () => {
      enqueueSnackbar('User deleted', { variant: 'success' });
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  if (usersQuery.isLoading) return <LoadingState label="Loading users..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Users" subtitle="Manage application users and roles." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <FilterBar searchValue={search} onSearchChange={setSearch} />
          {canManage ? (
            <Button
              variant="contained"
              onClick={() => {
                setEditing({ name: '', email: '', phone: '', role: 'admin', status: 'active', password: '' });
                setOpenForm(true);
              }}
            >
              Add User
            </Button>
          ) : null}
        </Stack>
      </Paper>
      <AppDataTable
        rows={usersQuery.data ?? []}
        emptyTitle="No users found"
        columns={[
          { key: 'name', label: 'Name', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
          { key: 'email', label: 'Email', render: (row) => row.email },
          { key: 'role', label: 'Role', render: (row) => row.role.replace('_', ' ') },
          { key: 'status', label: 'Status', render: (row) => <StatusBadge label={row.status ?? (row.active ? 'active' : 'inactive')} /> },
          ...(canManage
            ? [
                {
                  key: 'actions',
                  label: 'Actions',
                  render: (row: UserRecord) => (
                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        onClick={() => {
                          setEditing({
                            id: row.id,
                            name: row.name,
                            email: row.email,
                            phone: row.phone ?? '',
                            role: row.role,
                            status: row.status ?? (row.active ? 'active' : 'inactive'),
                            password: '',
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
        <DialogTitle>{editing.id ? 'Edit User' : 'Create User'}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ mt: 1 }}>
            <TextField label="Name" value={editing.name} onChange={(event) => setEditing((prev) => ({ ...prev, name: event.target.value }))} />
            <TextField label="Email" value={editing.email} onChange={(event) => setEditing((prev) => ({ ...prev, email: event.target.value }))} />
            <TextField label="Phone" value={editing.phone} onChange={(event) => setEditing((prev) => ({ ...prev, phone: event.target.value }))} />
            <TextField select label="Role" value={editing.role} onChange={(event) => setEditing((prev) => ({ ...prev, role: event.target.value as 'super_admin' | 'admin' | 'accountant' }))}>
              <MenuItem value="super_admin">Super Admin</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="accountant">Accountant</MenuItem>
            </TextField>
            <TextField select label="Status" value={editing.status} onChange={(event) => setEditing((prev) => ({ ...prev, status: event.target.value as 'active' | 'inactive' }))}>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </TextField>
            <TextField
              type="password"
              label={editing.id ? 'Password (optional)' : 'Password'}
              value={editing.password}
              onChange={(event) => setEditing((prev) => ({ ...prev, password: event.target.value }))}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenForm(false)}>Cancel</Button>
          <Button variant="contained" disabled={!editing.name || !editing.email || upsertMutation.isPending} onClick={() => upsertMutation.mutate()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={deleteId !== null}
        title="Delete user"
        description="This will remove the selected user account."
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId !== null) deleteMutation.mutate(deleteId);
        }}
      />
    </Stack>
  );
}
