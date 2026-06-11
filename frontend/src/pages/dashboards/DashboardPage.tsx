import { PageHeader } from '../../components/layout/PageHeader';
import { Stack } from '@mui/material';

export function DashboardPage() {
  return (
    <Stack spacing={2.5}>
      <PageHeader title="Operations Dashboard" subtitle="Legacy dashboard page." />
    </Stack>
  );
}
