import { Box, CircularProgress, Typography } from '@mui/material';

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <Box sx={{ py: 8, display: 'grid', placeItems: 'center', gap: 1 }}>
      <CircularProgress size={28} />
      <Typography color="text.secondary" variant="body2">
        {label}
      </Typography>
    </Box>
  );
}
