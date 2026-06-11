import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { Button, Paper, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';

import { StatusBadge } from '../../components/badges/StatusBadge';
import { AppDataTable } from '../../components/common/AppDataTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FilterBar } from '../../components/common/FilterBar';
import { PageHeader } from '../../components/layout/PageHeader';

type EntityRow = { id: number; name: string; code: string; status: 'active' | 'inactive' };
type Props = { title: string; subtitle: string; entityName: string; rows: EntityRow[] };

export function EntityManagementPage({ title, subtitle, entityName, rows }: Props) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const filtered = useMemo(() => rows.filter((row) => row.name.toLowerCase().includes(search.toLowerCase())), [rows, search]);

  return (
    <Stack spacing={2}>
      <PageHeader title={title} subtitle={subtitle} />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <FilterBar searchValue={search} onSearchChange={setSearch} />
      </Paper>
      <AppDataTable
        rows={filtered}
        emptyTitle={`No ${entityName.toLowerCase()} found`}
        columns={[
          { key: 'name', label: 'Name', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
          { key: 'code', label: 'Code', render: (row) => row.code },
          { key: 'status', label: 'Status', render: (row) => <StatusBadge label={row.status} /> },
          {
            key: 'actions',
            label: 'Actions',
            render: () => (
              <Button size="small" color="error" startIcon={<DeleteOutlineOutlinedIcon />} onClick={() => setOpen(true)}>
                Delete
              </Button>
            ),
          },
        ]}
      />
      <ConfirmDialog
        open={open}
        title={`Delete ${entityName}`}
        description={`This removes the selected ${entityName.toLowerCase()}.`}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          enqueueSnackbar(`${entityName} deleted (demo).`, { variant: 'success' });
        }}
      />
    </Stack>
  );
}
