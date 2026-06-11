import { createTheme } from '@mui/material';

export type ThemeSettings = {
  primary: string;
  secondary: string;
  backgroundDefault: string;
  backgroundPaper: string;
  gradientStart: string;
  gradientEnd: string;
};

export const defaultThemeSettings: ThemeSettings = {
  primary: '#1d4ed8',
  secondary: '#0f766e',
  backgroundDefault: '#f4f6fb',
  backgroundPaper: '#ffffff',
  gradientStart: '#1d4ed8',
  gradientEnd: '#0f766e',
};

export function buildAppTheme(settings: ThemeSettings) {
  return createTheme({
    palette: {
      mode: 'light',
      primary: { main: settings.primary },
      secondary: { main: settings.secondary },
      background: {
        default: settings.backgroundDefault,
        paper: settings.backgroundPaper,
      },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: "'Inter','Segoe UI',Roboto,Arial,sans-serif",
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 600 },
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { textTransform: 'none', borderRadius: 10, fontWeight: 600 } },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: `linear-gradient(90deg, ${settings.gradientStart}, ${settings.gradientEnd})`,
            color: '#fff',
          },
        },
      },
    },
  });
}
