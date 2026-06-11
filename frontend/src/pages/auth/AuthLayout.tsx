import { Box, Container, Paper, Stack } from '@mui/material';
import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', alignItems: 'center', bgcolor: 'background.default', py: 3 }}>
      <Container maxWidth="sm">
        <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 4 } }}>
          <Stack spacing={1.2} sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
              <Box
                component="img"
                src="/branding/logo.png"
                alt="Entry Tracking System logo"
                sx={{
                  width: 140,
                  height: 140,
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Stack>
          <Outlet />
        </Paper>
      </Container>
    </Box>
  );
}
