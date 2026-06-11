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

export function PositionsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canManage = hasPermission('positions.manage');
  const [search, setSearch] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editing, setEditing] = useState<{ id?: number; name: string; description: string; status: 'active' | 'inactive' }>({
    name: '',
    description: '',
    status: 'active',
  });
  const debouncedSearch = useDebouncedValue(search, 300);
  const positionsQuery = useQuery({
    queryKey: ['positions'],
    queryFn: () => referenceService.getPositions(),
  });

  const rows = (positionsQuery.data ?? []).filter((position) =>
    (position.name ?? position.title ?? '').toLowerCase().includes(debouncedSearch.toLowerCase()),
  );

  const upsertMutation = useMutation({
    mutationFn: async () => {
      const payload = { name: editing.name.trim(), description: editing.description.trim(), status: editing.status };
      if (editing.id) return referenceService.updatePosition(editing.id, payload);
      return referenceService.createPosition(payload);
    },
    onSuccess: () => {
      enqueueSnackbar(`Position ${editing.id ? 'updated' : 'created'} successfully`, { variant: 'success' });
      setOpenForm(false);
      setEditing({ name: '', description: '', status: 'active' });
      queryClient.invalidateQueries({ queryKey: ['positions'] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => referenceService.deletePosition(id),
    onSuccess: () => {
      enqueueSnackbar('Position deleted', { variant: 'success' });
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['positions'] });
    },
  });

  if (positionsQuery.isLoading) return <LoadingState label="Loading positions..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Positions" subtitle="Configure member positions." />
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
              Add Position
            </Button>
          ) : null}
        </Stack>
      </Paper>
      <AppDataTable
        rows={rows}
        emptyTitle="No positions found"
        columns={[
          {
            key: 'name',
            label: 'Position',
            render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name ?? row.title ?? '-'}</Typography>,
          },
          { key: 'description', label: 'Description', render: (row) => row.description ?? row.level ?? '-' },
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
                            name: row.name ?? row.title ?? '',
                            description: row.description ?? row.level ?? '',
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
        <DialogTitle>{editing.id ? 'Edit Position' : 'New Position'}</DialogTitle>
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
        title="Delete position"
        description="This will remove the selected position."
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId !== null) deleteMutation.mutate(deleteId);
        }}
      />
    </Stack>
  );
}
