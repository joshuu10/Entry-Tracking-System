import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import { Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

type Props = { label: string; value: string | number; icon?: ReactNode };

export function StatCard({ label, value, icon }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        {icon ?? <TrendingUpOutlinedIcon fontSize="small" color="action" />}
      </Stack>
      <Typography variant="h5" sx={{ mt: 1, fontWeight: 700 }}>
        {value}
      </Typography>
    </Paper>
  );
}
