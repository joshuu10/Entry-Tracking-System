import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import QrCodeScannerOutlinedIcon from '@mui/icons-material/QrCodeScannerOutlined';
import {
  Button,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';

import type { ReportChartFilters } from '../../api/types';
import { StatCard } from '../../components/common/StatCard';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { referenceService } from '../../services/reference.service';
import { reportsService } from '../../services/reports.service';

const CHART_COLORS = ['#1d4ed8', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

type DatePreset = '7d' | '30d' | '90d' | 'custom';

const SCAN_STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'exceeded_daily_scan_limit', label: 'Exceeded daily limit' },
  { value: 'invalid_badge', label: 'Invalid badge' },
  { value: 'inactive_member', label: 'Inactive member' },
  { value: 'duplicate_scan', label: 'Duplicate scan' },
];

function presetToRange(preset: DatePreset): { start_date: string; end_date: string } {
  const end = dayjs();
  if (preset === '30d') {
    return { start_date: end.subtract(29, 'day').format('YYYY-MM-DD'), end_date: end.format('YYYY-MM-DD') };
  }
  if (preset === '90d') {
    return { start_date: end.subtract(89, 'day').format('YYYY-MM-DD'), end_date: end.format('YYYY-MM-DD') };
  }
  return { start_date: end.subtract(6, 'day').format('YYYY-MM-DD'), end_date: end.format('YYYY-MM-DD') };
}

function statusLabel(status: string): string {
  return SCAN_STATUS_OPTIONS.find((item) => item.value === status)?.label ?? status.replaceAll('_', ' ');
}

export function ReportsDashboardPage() {
  const [datePreset, setDatePreset] = useState<DatePreset>('7d');
  const initialRange = presetToRange('7d');
  const [startDate, setStartDate] = useState(initialRange.start_date);
  const [endDate, setEndDate] = useState(initialRange.end_date);
  const [departmentId, setDepartmentId] = useState<number | ''>('');
  const [positionId, setPositionId] = useState<number | ''>('');
  const [scanPointId, setScanPointId] = useState<number | ''>('');
  const [scanStatus, setScanStatus] = useState('');

  const chartFilters = useMemo((): ReportChartFilters => {
    const filters: ReportChartFilters = {
      start_date: startDate,
      end_date: endDate,
    };
    if (departmentId) filters.department_id = departmentId;
    if (positionId) filters.position_id = positionId;
    if (scanPointId) filters.scan_point_id = scanPointId;
    if (scanStatus) filters.scan_status = scanStatus;
    return filters;
  }, [departmentId, endDate, positionId, scanPointId, scanStatus, startDate]);

  const departmentsQuery = useQuery({ queryKey: ['report-departments'], queryFn: () => referenceService.getDepartments() });
  const positionsQuery = useQuery({ queryKey: ['report-positions'], queryFn: () => referenceService.getPositions() });
  const scanPointsQuery = useQuery({ queryKey: ['report-scan-points'], queryFn: () => referenceService.getScanPoints() });

  const chartsQuery = useQuery({
    queryKey: ['report-charts', chartFilters],
    queryFn: () => reportsService.getCharts(chartFilters),
  });

  const applyPreset = (preset: DatePreset) => {
    setDatePreset(preset);
    if (preset !== 'custom') {
      const range = presetToRange(preset);
      setStartDate(range.start_date);
      setEndDate(range.end_date);
    }
  };

  const resetFilters = () => {
    const range = presetToRange('7d');
    setDatePreset('7d');
    setStartDate(range.start_date);
    setEndDate(range.end_date);
    setDepartmentId('');
    setPositionId('');
    setScanPointId('');
    setScanStatus('');
  };

  if (chartsQuery.isLoading) {
    return <LoadingState label="Loading report charts..." />;
  }

  const charts = chartsQuery.data;
  const scansByDay = (charts?.trend ?? []).map((row) => ({
    date: row.scan_date ? dayjs(row.scan_date).format('MMM D') : '',
    scans: row.total,
  }));

  const byDepartment = (charts?.by_department ?? []).map((row) => ({
    name: row.department_name_snapshot ?? 'Unknown',
    scans: row.total,
  }));

  const byScanPoint = (charts?.by_scan_point ?? []).map((row) => ({
    name: row.scan_point_name_snapshot ?? 'Unknown',
    scans: row.total,
  }));

  const byPosition = (charts?.by_position ?? []).map((row) => ({
    name: row.position_name_snapshot ?? 'Unknown',
    scans: row.total,
  }));

  const byStatusRows = charts?.by_status ?? [];
  const totalScans = byStatusRows.reduce((sum, row) => sum + row.total, 0);
  const acceptedScans = byStatusRows.find((row) => row.scan_status === 'accepted')?.total ?? 0;
  const rejectedScans = totalScans - acceptedScans;

  const statusBreakdown = byStatusRows
    .filter((row) => row.total > 0)
    .map((row, index) => ({
      name: statusLabel(row.scan_status ?? 'unknown'),
      value: row.total,
      color: CHART_COLORS[index % CHART_COLORS.length],
    }));

  const acceptedRejected = [
    { name: 'Accepted', value: acceptedScans, color: '#22c55e' },
    { name: 'Rejected / other', value: rejectedScans, color: '#ef4444' },
  ].filter((item) => item.value > 0);

  const rangeLabel = `${dayjs(startDate).format('MMM D, YYYY')} – ${dayjs(endDate).format('MMM D, YYYY')}`;

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Reports Dashboard"
        subtitle="Filter by date range, department, position, scan point, or status — charts update automatically."
      />

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Typography variant="subtitle2" color="text.secondary">
            Filters · {rangeLabel}
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Date range"
                value={datePreset}
                onChange={(event) => applyPreset(event.target.value as DatePreset)}
              >
                <MenuItem value="7d">Last 7 days</MenuItem>
                <MenuItem value="30d">Last 30 days</MenuItem>
                <MenuItem value="90d">Last 90 days</MenuItem>
                <MenuItem value="custom">Custom range</MenuItem>
              </TextField>
            </Grid>
            {datePreset === 'custom' ? (
              <>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="From"
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="To"
                    value={endDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Grid>
              </>
            ) : null}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Department"
                value={departmentId}
                onChange={(event) => setDepartmentId(event.target.value ? Number(event.target.value) : '')}
              >
                <MenuItem value="">All departments</MenuItem>
                {(departmentsQuery.data ?? []).map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Position"
                value={positionId}
                onChange={(event) => setPositionId(event.target.value ? Number(event.target.value) : '')}
              >
                <MenuItem value="">All positions</MenuItem>
                {(positionsQuery.data ?? []).map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Scan point"
                value={scanPointId}
                onChange={(event) => setScanPointId(event.target.value ? Number(event.target.value) : '')}
              >
                <MenuItem value="">All scan points</MenuItem>
                {(scanPointsQuery.data ?? []).map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Scan status"
                value={scanStatus}
                onChange={(event) => setScanStatus(event.target.value)}
              >
                {SCAN_STATUS_OPTIONS.map((option) => (
                  <MenuItem key={option.value || 'all'} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }} sx={{ display: 'flex', alignItems: 'center' }}>
              <Button variant="outlined" size="small" onClick={resetFilters}>
                Reset filters
              </Button>
            </Grid>
          </Grid>
        </Stack>
      </Paper>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard label="Total scans" value={totalScans} icon={<QrCodeScannerOutlinedIcon color="primary" />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard label="Accepted" value={acceptedScans} icon={<CheckCircleOutlineOutlinedIcon color="success" />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard label="Rejected / other" value={rejectedScans} icon={<CancelOutlinedIcon color="error" />} />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Scan trend
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={scansByDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="scans" stroke="#1d4ed8" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Accepted vs rejected
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie
                  data={acceptedRejected.length ? acceptedRejected : [{ name: 'No scans', value: 1, color: '#94a3b8' }]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {(acceptedRejected.length ? acceptedRejected : [{ name: 'No scans', value: 1, color: '#94a3b8' }]).map(
                    (entry, index) => (
                      <Cell key={entry.name} fill={entry.color ?? CHART_COLORS[index % CHART_COLORS.length]} />
                    ),
                  )}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 300 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              By scan status
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={statusBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-20} textAnchor="end" height={70} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 300 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              By department
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={byDepartment}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="scans" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 300 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              By scan point
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={byScanPoint}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="scans" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 300 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              By position
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={byPosition}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="scans" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
