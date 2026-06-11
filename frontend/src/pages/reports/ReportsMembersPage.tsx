import { MenuItem, Paper, Stack, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

import { AppDataTable } from '../../components/common/AppDataTable';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { referenceService } from '../../services/reference.service';
import { reportsService } from '../../services/reports.service';

export function ReportsMembersPage() {
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<number | 'all'>('all');
  const debouncedSearch = useDebouncedValue(search, 300);
  const membersQuery = useQuery({
    queryKey: ['membersReport'],
    queryFn: () => reportsService.getMemberReport(),
  });
  const scansQuery = useQuery({
    queryKey: ['scanHistoryForMembersReport'],
    queryFn: () => reportsService.getScanLogs(),
  });
  const departmentsQuery = useQuery({
    queryKey: ['report-departments'],
    queryFn: () => referenceService.getDepartments(),
  });

  const rows = useMemo(() => {
    const logs = scansQuery.data ?? [];
    return (membersQuery.data ?? []).map((member) => {
      const memberLogs = logs.filter(
        (log) =>
          log.member_id === member.id ||
          (log.member_name ?? log.member_name_snapshot ?? '').toLowerCase() === member.full_name.toLowerCase(),
      );

      const denied = memberLogs.filter((log) => (log.result ?? log.scan_status) !== 'granted').length;
      const accepted = memberLogs.length - denied;
      const attendance = memberLogs.length ? `${Math.round((accepted / memberLogs.length) * 100)}%` : '0%';

      return {
        id: member.id,
        member: member.full_name,
        department: member.department?.name ?? '-',
        attendance,
        lateCount: denied,
      };
    }).filter((row) => {
      const bySearch = row.member.toLowerCase().includes(debouncedSearch.toLowerCase());
      if (departmentFilter === 'all') return bySearch;
      const selectedDepartment = departmentsQuery.data?.find((item) => item.id === departmentFilter)?.name ?? '';
      return bySearch && row.department === selectedDepartment;
    });
  }, [debouncedSearch, departmentFilter, departmentsQuery.data, membersQuery.data, scansQuery.data]);

  if (membersQuery.isLoading || scansQuery.isLoading || departmentsQuery.isLoading) return <LoadingState label="Loading member reports..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Member Reports" subtitle="Attendance and punctuality by member." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
          <FilterBar searchValue={search} onSearchChange={setSearch} />
          <TextField
            select
            size="small"
            label="Department"
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value === 'all' ? 'all' : Number(event.target.value))}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="all">All</MenuItem>
            {(departmentsQuery.data ?? []).map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </Paper>
      <AppDataTable
        rows={rows}
        columns={[
          { key: 'member', label: 'Member', render: (row) => row.member },
          { key: 'department', label: 'Department', render: (row) => row.department },
          { key: 'attendance', label: 'Attendance', render: (row) => row.attendance },
          { key: 'lateCount', label: 'Late Arrivals', render: (row) => row.lateCount.toString() },
        ]}
      />
    </Stack>
  );
}
