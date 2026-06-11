import dayjs from 'dayjs';
import { Paper, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

import { AppDataTable } from '../../components/common/AppDataTable';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { reportsService } from '../../services/reports.service';

export function ReportsScansPage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const scansQuery = useQuery({
    queryKey: ['scanHistoryReport'],
    queryFn: () => reportsService.getScanLogs(),
  });

  const rows = useMemo(() => {
    const bucket = new Map<string, { id: number; date: string; scans: number; denied: number }>();
    (scansQuery.data ?? []).forEach((item, index) => {
      const date = dayjs(item.scanned_at ?? item.scan_datetime).format('YYYY-MM-DD');
      if (!bucket.has(date)) {
        bucket.set(date, { id: index + 1, date, scans: 0, denied: 0 });
      }
      const entry = bucket.get(date)!;
      entry.scans += 1;
      if ((item.result ?? item.scan_status) !== 'granted') {
        entry.denied += 1;
      }
    });

    return Array.from(bucket.values())
      .filter((row) => row.date.toLowerCase().includes(debouncedSearch.toLowerCase()))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [debouncedSearch, scansQuery.data]);

  if (scansQuery.isLoading) return <LoadingState label="Loading scan reports..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Scan Reports" subtitle="Daily scan and denial summaries." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <FilterBar searchValue={search} onSearchChange={setSearch} />
      </Paper>
      <AppDataTable
        rows={rows}
        columns={[
          { key: 'date', label: 'Date', render: (row) => row.date },
          { key: 'scans', label: 'Scans', render: (row) => row.scans.toLocaleString() },
          { key: 'denied', label: 'Denied', render: (row) => row.denied.toString() },
        ]}
      />
    </Stack>
  );
}
