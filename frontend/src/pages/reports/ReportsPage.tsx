import { Paper, Stack, Tab, Tabs } from '@mui/material';
import { useState } from 'react';

import { PageHeader } from '../../components/layout/PageHeader';
import { ReportsDashboardPage } from './ReportsDashboardPage';
import { ReportsMembersPage } from './ReportsMembersPage';
import { ReportsScansPage } from './ReportsScansPage';

export function ReportsPage() {
  const [tab, setTab] = useState(0);

  return (
    <Stack spacing={2}>
      <PageHeader title="Reports" subtitle="Dashboard summaries and detailed scan/member reporting." />
      <Paper variant="outlined" sx={{ p: 1 }}>
        <Tabs value={tab} onChange={(_, next) => setTab(next)}>
          <Tab label="Reports Dashboard" />
          <Tab label="Scan Reports" />
          <Tab label="Member Reports" />
        </Tabs>
      </Paper>
      {tab === 0 ? <ReportsDashboardPage /> : null}
      {tab === 1 ? <ReportsScansPage /> : null}
      {tab === 2 ? <ReportsMembersPage /> : null}
    </Stack>
  );
}
