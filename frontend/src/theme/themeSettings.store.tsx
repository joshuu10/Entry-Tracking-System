import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { defaultThemeSettings, type ThemeSettings } from './theme';

const STORAGE_KEY = 'entry-tracking.theme-settings';

type ThemeSettingsContextValue = {
  settings: ThemeSettings;
  updateSettings: (next: ThemeSettings) => void;
};

const ThemeSettingsContext = createContext<ThemeSettingsContextValue | null>(null);

function readStoredSettings(): ThemeSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultThemeSettings;
    return { ...defaultThemeSettings, ...(JSON.parse(raw) as Partial<ThemeSettings>) };
  } catch {
    return defaultThemeSettings;
  }
}

export function ThemeSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(() => readStoredSettings());

  const value = useMemo<ThemeSettingsContextValue>(
    () => ({
      settings,
      updateSettings: (next) => {
        setSettings(next);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      },
    }),
    [settings],
  );

  return <ThemeSettingsContext.Provider value={value}>{children}</ThemeSettingsContext.Provider>;
}

export function useThemeSettings() {
  const context = useContext(ThemeSettingsContext);
  if (!context) {
    throw new Error('useThemeSettings must be used within ThemeSettingsProvider');
  }
  return context;
}
