import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import { Button, Paper, Stack, Typography } from '@mui/material';

import { PageHeader } from '../../components/layout/PageHeader';

export function ReportsExportPage() {
  return (
    <Stack spacing={2}>
      <PageHeader title="Export Reports" subtitle="Generate CSV and PDF exports for external systems." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={1.5}>
          <Typography variant="body2" color="text.secondary">
            Export presets: Daily Scans, Member Attendance, Department Summary
          </Typography>
          <Button variant="contained" startIcon={<FileDownloadOutlinedIcon />}>
            Export Current Month
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
