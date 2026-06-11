import { FormControlLabel, Paper, Stack, Switch, TextField } from '@mui/material';

import { PageHeader } from '../../components/layout/PageHeader';

export function BadgeDesignerPage() {
  return (
    <Stack spacing={2}>
      <PageHeader title="Badge Designer" subtitle="Configure visual badge fields and colors." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2}>
          <TextField size="small" label="Template Name" defaultValue="Default Employee" />
          <TextField size="small" label="Primary Color" defaultValue="#1d4ed8" />
          <TextField size="small" label="Accent Color" defaultValue="#0f766e" />
          <FormControlLabel control={<Switch defaultChecked />} label="Show QR Code" />
          <FormControlLabel control={<Switch defaultChecked />} label="Show Photo" />
        </Stack>
      </Paper>
    </Stack>
  );
}
