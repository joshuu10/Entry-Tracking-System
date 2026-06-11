import { Paper, Typography } from '@mui/material';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { DashboardTrendPoint } from '../../api/types';

export function ScanTrendChart({ data }: { data: DashboardTrendPoint[] }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, height: 330 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Weekly Scan Trend
      </Typography>
      <ResponsiveContainer width="100%" height={255}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="entriesFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="entries" stroke="#1d4ed8" fillOpacity={1} fill="url(#entriesFill)" />
          <Area type="monotone" dataKey="denied" stroke="#dc2626" fillOpacity={0.05} fill="#dc2626" />
        </AreaChart>
      </ResponsiveContainer>
    </Paper>
  );
}
