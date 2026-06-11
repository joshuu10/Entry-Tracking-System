import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useSnackbar } from 'notistack';

import { StatusBadge } from '../../components/badges/StatusBadge';
import { AppDataTable } from '../../components/common/AppDataTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useAuth } from '../../hooks/useAuth';
import { referenceService } from '../../services/reference.service';

export function DepartmentsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canManage = hasPermission('departments.manage');
  const [search, setSearch] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editing, setEditing] = useState<{ id?: number; name: string; description: string; status: 'active' | 'inactive' }>({
    name: '',
    description: '',
    status: 'active',
  });
  const debouncedSearch = useDebouncedValue(search, 300);
  const departmentsQuery = useQuery({
    queryKey: ['departments'],
    queryFn: () => referenceService.getDepartments(),
  });

  const rows = (departmentsQuery.data ?? []).filter((department) =>
    department.name.toLowerCase().includes(debouncedSearch.toLowerCase()),
  );

  const upsertMutation = useMutation({
    mutationFn: async () => {
      const payload = { name: editing.name.trim(), description: editing.description.trim(), status: editing.status };
      if (editing.id) {
        return referenceService.updateDepartment(editing.id, payload);
      }
      return referenceService.createDepartment(payload);
    },
    onSuccess: () => {
      enqueueSnackbar(`Department ${editing.id ? 'updated' : 'created'} successfully`, { variant: 'success' });
      setOpenForm(false);
      setEditing({ name: '', description: '', status: 'active' });
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: () => enqueueSnackbar('Could not save department', { variant: 'error' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => referenceService.deleteDepartment(id),
    onSuccess: () => {
      enqueueSnackbar('Department deleted', { variant: 'success' });
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: () => enqueueSnackbar('Could not delete department', { variant: 'error' }),
  });

  if (departmentsQuery.isLoading) return <LoadingState label="Loading departments..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Departments" subtitle="Manage organization units." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <FilterBar searchValue={search} onSearchChange={setSearch} />
          {canManage ? (
            <Button
              variant="contained"
              onClick={() => {
                setEditing({ name: '', description: '', status: 'active' });
                setOpenForm(true);
              }}
            >
              Add Department
            </Button>
          ) : null}
        </Stack>
      </Paper>
      <AppDataTable
        rows={rows}
        emptyTitle="No departments found"
        columns={[
          { key: 'name', label: 'Department', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
          { key: 'description', label: 'Description', render: (row) => row.description ?? '-' },
          { key: 'status', label: 'Status', render: (row) => <StatusBadge label={row.status ?? (row.active ? 'active' : 'inactive')} /> },
          ...(canManage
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
        <DialogTitle>{editing.id ? 'Edit Department' : 'New Department'}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ mt: 1 }}>
            <TextField label="Name" value={editing.name} onChange={(event) => setEditing((prev) => ({ ...prev, name: event.target.value }))} />
            <TextField
              label="Description"
              multiline
              minRows={2}
              value={editing.description}
              onChange={(event) => setEditing((prev) => ({ ...prev, description: event.target.value }))}
            />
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
        title="Delete department"
        description="This will remove the selected department."
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId !== null) {
            deleteMutation.mutate(deleteId);
          }
        }}
      />
    </Stack>
  );
}
