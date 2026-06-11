import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import QrCodeScannerOutlinedIcon from '@mui/icons-material/QrCodeScannerOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { Box, Grid, Paper, Stack, Typography } from '@mui/material';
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

import { StatusBadge } from '../badges/StatusBadge';
import { StatCard } from '../common/StatCard';
import { LoadingState } from '../LoadingState';
import { PageHeader } from '../layout/PageHeader';
import { dashboardService } from '../../services/dashboard.service';
import type { UserRole } from '../../api/types';
import { formatDateTime } from '../../utils/format';

const CHART_COLORS = ['#1d4ed8', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

type DashboardOverviewProps = {
  role: UserRole;
  title: string;
  subtitle: string;
};

export function DashboardOverview({ role, title, subtitle }: DashboardOverviewProps) {
  const overviewQuery = useQuery({ queryKey: ['dashboard-overview'], queryFn: () => dashboardService.getOverview() });
  const isAccountant = role === 'accountant';

  if (overviewQuery.isLoading) return <LoadingState label="Loading dashboard..." />;

  const data = overviewQuery.data;
  const charts = data?.charts;

  const acceptedRejected = [
    { name: 'Accepted', value: data?.accepted_scans_today ?? 0, color: '#22c55e' },
    { name: 'Rejected', value: data?.rejected_scans_today ?? 0, color: '#ef4444' },
  ].filter((item) => item.value > 0);

  const scansByDay = (charts?.trend ?? []).map((row) => ({
    date: row.scan_date ?? '',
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

  return (
    <Stack spacing={2.5}>
      <PageHeader title={title} subtitle={subtitle} />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <StatCard label="Total Members" value={data?.total_registered_members ?? 0} icon={<GroupsOutlinedIcon color="primary" />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <StatCard label="Active Members" value={data?.active_members ?? 0} icon={<GroupsOutlinedIcon color="success" />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <StatCard label="Scans Today" value={data?.total_scans_today ?? 0} icon={<QrCodeScannerOutlinedIcon color="primary" />} />
        </Grid>
        {!isAccountant ? (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <StatCard label="Scan Points" value={data?.scan_points_count ?? 0} icon={<LocationOnOutlinedIcon color="primary" />} />
          </Grid>
        ) : null}
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <StatCard label="Accepted Today" value={data?.accepted_scans_today ?? 0} icon={<QrCodeScannerOutlinedIcon color="success" />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <StatCard label="Rejected Today" value={data?.rejected_scans_today ?? 0} icon={<WarningAmberOutlinedIcon color="warning" />} />
        </Grid>
        {!isAccountant ? (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <StatCard
              label="Exceeded Daily Limit"
              value={data?.members_exceeded_limit_today ?? 0}
              icon={<WarningAmberOutlinedIcon color="error" />}
            />
          </Grid>
        ) : null}
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Scans by Day (Last 7 Days)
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
              Accepted vs Rejected (Today)
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie data={acceptedRejected.length ? acceptedRejected : [{ name: 'No scans', value: 1, color: '#94a3b8' }]} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {acceptedRejected.map((entry, index) => (
                    <Cell key={entry.name} fill={entry.color ?? CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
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
              Scans by Department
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
              Scans by Scan Point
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
        <Grid size={{ xs: 12 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 300 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Scans by Position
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

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>
          Last 5 Scanned Records
        </Typography>
        <Stack spacing={1}>
          {(data?.last_scans ?? []).length === 0 ? (
            <Typography color="text.secondary">No scan records yet.</Typography>
          ) : (
            (data?.last_scans ?? []).map((scan) => (
              <Paper key={scan.id} variant="outlined" sx={{ p: 1.25 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
                  <Box>
                    <Typography sx={{ fontWeight: 600 }}>{scan.member_name ?? 'Unknown member'}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {scan.department_name ? `Department: ${scan.department_name}` : null}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {scan.position_name ? `Position: ${scan.position_name}` : null}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {scan.scan_point_name ?? '—'} · {formatDateTime(scan.scan_datetime)}
                    </Typography>
                  </Box>
                  <StatusBadge label={scan.scan_status === 'accepted' ? 'granted' : 'denied'} />
                </Stack>
              </Paper>
            ))
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}
