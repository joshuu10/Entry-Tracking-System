import { MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

import { AppDataTable } from '../../components/common/AppDataTable';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatusBadge } from '../../components/badges/StatusBadge';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { referenceService } from '../../services/reference.service';
import { scanService } from '../../services/scan.service';

export function ScanHistoryPage() {
  const [search, setSearch] = useState('');
  const [scanPointFilter, setScanPointFilter] = useState<number | 'all'>('all');
  const debouncedSearch = useDebouncedValue(search, 300);
  const historyQuery = useQuery({ queryKey: ['scan-history'], queryFn: () => scanService.getRecentScans() });
  const scanPointsQuery = useQuery({ queryKey: ['scan-points-history'], queryFn: () => referenceService.getScanPoints() });

  const rows = useMemo(
    () =>
      (historyQuery.data ?? [])
        .filter((row) => {
          const memberName = (row.member_name ?? row.member_name_snapshot ?? '').toLowerCase();
          const bySearch =
            memberName.includes(debouncedSearch.toLowerCase()) ||
            (row.scan_point?.name ?? row.scan_point_name_snapshot ?? '').toLowerCase().includes(debouncedSearch.toLowerCase());
          const byPoint = scanPointFilter === 'all' || row.scan_point_id === scanPointFilter;
          return bySearch && byPoint;
        })
        .map((row) => ({
          id: row.id,
          member: row.member_name ?? row.member_name_snapshot ?? '-',
          point: row.scan_point?.name ?? row.scan_point_name_snapshot ?? '-',
          result: (row.result ?? row.scan_status ?? 'denied') as 'granted' | 'denied' | 'duplicate' | 'expired',
          time: row.scanned_at ?? row.scan_datetime ?? '-',
        })),
    [debouncedSearch, historyQuery.data, scanPointFilter],
  );

  if (historyQuery.isLoading || scanPointsQuery.isLoading) return <LoadingState label="Loading scan history..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Scan History" subtitle="Recent scan logs and outcomes." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
          <FilterBar searchValue={search} onSearchChange={setSearch} />
          <TextField
            select
            size="small"
            label="Scan Point"
            value={scanPointFilter}
            onChange={(event) => setScanPointFilter(event.target.value === 'all' ? 'all' : Number(event.target.value))}
            sx={{ minWidth: 220 }}
          >
            <MenuItem value="all">All</MenuItem>
            {(scanPointsQuery.data ?? []).map((point) => (
              <MenuItem key={point.id} value={point.id}>
                {point.name}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </Paper>
      <AppDataTable
        rows={rows}
        columns={[
          { key: 'member', label: 'Member', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.member}</Typography> },
          { key: 'point', label: 'Scan Point', render: (row) => row.point },
          { key: 'result', label: 'Result', render: (row) => <StatusBadge label={row.result} /> },
          { key: 'time', label: 'Time', render: (row) => row.time },
        ]}
      />
    </Stack>
  );
}
