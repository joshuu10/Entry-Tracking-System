import { Alert, Stack } from '@mui/material';

import { PageHeader } from '../../components/layout/PageHeader';

export function ScanResultPage() {
  return (
    <Stack spacing={2}>
      <PageHeader title="Scan Result" subtitle="Last processed scan details and decision." />
      <Alert severity="success">Access granted for John Doe at Main Entrance.</Alert>
      <Alert severity="info">Last update: just now</Alert>
    </Stack>
  );
}
