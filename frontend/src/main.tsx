import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SnackbarProvider } from 'notistack';
import { useMemo } from 'react';

import { queryClient } from './api/queryClient';
import { AppRouter } from './routes/AppRouter';
import { AuthProvider } from './store/auth.store';
import { ThemeSettingsProvider, useThemeSettings } from './theme/themeSettings.store';
import { buildAppTheme } from './theme/theme';
import './index.css';

function ThemedApp() {
  const { settings } = useThemeSettings();
  const appTheme = useMemo(() => buildAppTheme(settings), [settings]);

  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <SnackbarProvider maxSnack={3} autoHideDuration={3500} anchorOrigin={{ horizontal: 'right', vertical: 'top' }}>
          <AuthProvider>
            <AppRouter />
          </AuthProvider>
        </SnackbarProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeSettingsProvider>
      <ThemedApp />
    </ThemeSettingsProvider>
  </StrictMode>,
);
