import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper variant="outlined" sx={{ p: 4, maxWidth: 440 }}>
        <Stack spacing={1.5}>
          <Typography variant="h5">Page not found</Typography>
          <Typography color="text.secondary">
            The page you are looking for does not exist or your session does not have access to it.
          </Typography>
          <Button component={RouterLink} to="/" variant="contained">
            Go to dashboard
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
