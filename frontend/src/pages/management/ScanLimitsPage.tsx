import { Alert, Paper, Stack, TextField } from '@mui/material';

import { PageHeader } from '../../components/layout/PageHeader';

export function ScanLimitsPage() {
  return (
    <Stack spacing={2}>
      <PageHeader title="Scan Limits" subtitle="Configure anti-duplicate and cooldown rules." />
      <Alert severity="info">Changes here affect scanner behavior system-wide.</Alert>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Stack sx={{ flex: 1 }}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <TextField fullWidth label="Cooldown (seconds)" defaultValue="8" size="small" />
          </Paper>
        </Stack>
        <Stack sx={{ flex: 1 }}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <TextField fullWidth label="Duplicate Window (seconds)" defaultValue="30" size="small" />
          </Paper>
        </Stack>
        <Stack sx={{ flex: 1 }}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <TextField fullWidth label="Daily Scan Cap Per Badge" defaultValue="400" size="small" />
          </Paper>
        </Stack>
      </Stack>
    </Stack>
  );
}
