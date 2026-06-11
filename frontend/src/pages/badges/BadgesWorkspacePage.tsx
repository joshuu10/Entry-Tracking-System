import { Paper, Stack, Tab, Tabs } from '@mui/material';
import { useState } from 'react';

import { PageHeader } from '../../components/layout/PageHeader';
import { BadgeBulkPrintingPage } from './BadgeBulkPrintingPage';
import { BadgePreviewPage } from './BadgePreviewPage';
import { BadgePrintingPage } from './BadgePrintingPage';
import { BadgeTemplatesPage } from './BadgeTemplatesPage';
import { BadgesPage } from './BadgesPage';

export function BadgesWorkspacePage() {
  const [tab, setTab] = useState(0);

  return (
    <Stack spacing={2}>
      <PageHeader title="Badges" subtitle="Manage templates, design, preview, print, and bulk print workflows." />
      <Paper variant="outlined" sx={{ p: 1 }}>
        <Tabs value={tab} onChange={(_, next) => setTab(next)} variant="scrollable" scrollButtons="auto">
          <Tab label="Overview" />
          <Tab label="Badge Templates (Designer)" />
          <Tab label="Badge Preview" />
          <Tab label="Badge Printing" />
          <Tab label="Bulk Printing" />
        </Tabs>
      </Paper>
      {tab === 0 ? <BadgesPage /> : null}
      {tab === 1 ? <BadgeTemplatesPage /> : null}
      {tab === 2 ? <BadgePreviewPage /> : null}
      {tab === 3 ? <BadgePrintingPage /> : null}
      {tab === 4 ? <BadgeBulkPrintingPage /> : null}
    </Stack>
  );
}
