import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { Paper, Stack, Typography } from '@mui/material';

export function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <Paper variant="outlined" sx={{ p: 4 }}>
      <Stack spacing={1} sx={{ alignItems: 'center' }}>
        <InboxOutlinedIcon color="disabled" />
        <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
        {subtitle ? (
          <Typography color="text.secondary" variant="body2" sx={{ textAlign: 'center' }}>
            {subtitle}
          </Typography>
        ) : null}
      </Stack>
    </Paper>
  );
}
