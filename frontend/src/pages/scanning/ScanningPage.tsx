import { Tab, Tabs, Paper, Stack } from '@mui/material';
import { useState } from 'react';

import { PageHeader } from '../../components/layout/PageHeader';
import { ScanHistoryPage } from './ScanHistoryPage';
import { ScanResultPage } from './ScanResultPage';
import { ScannerPage } from './ScannerPage';

export function ScanningPage() {
  const [tab, setTab] = useState(0);

  return (
    <Stack spacing={2}>
      <PageHeader title="Scanning" subtitle="Run scans, review history, and inspect latest results." />
      <Paper variant="outlined" sx={{ p: 1 }}>
        <Tabs value={tab} onChange={(_, next) => setTab(next)} variant="scrollable" scrollButtons="auto">
          <Tab label="Scanning" />
          <Tab label="Scanning History" />
          <Tab label="Scan Results" />
        </Tabs>
      </Paper>
      {tab === 0 ? <ScannerPage /> : null}
      {tab === 1 ? <ScanHistoryPage /> : null}
      {tab === 2 ? <ScanResultPage /> : null}
    </Stack>
  );
}
