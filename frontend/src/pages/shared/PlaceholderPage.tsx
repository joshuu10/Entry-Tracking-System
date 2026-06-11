import { Paper, Stack, Typography } from '@mui/material';

import { PageHeader } from '../../components/layout/PageHeader';

export function PlaceholderPage({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <Stack spacing={2.5}>
      <PageHeader title={title} subtitle={subtitle} />
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography color="text.secondary">
          This module is wired and ready for endpoint-driven enhancements.
        </Typography>
      </Paper>
    </Stack>
  );
}
