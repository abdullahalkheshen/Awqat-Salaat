import React, {createContext, useContext, useMemo} from 'react';
import {useColorScheme} from 'react-native';
import {useSettingsStore} from '../../core/state/settings-store';
import {getThemeColors, ThemeColors} from '../theme';

const ThemeContext = createContext<ThemeColors | null>(null);

export function useTheme(): ThemeColors {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export function ThemeProvider({children}: {children: React.ReactNode}) {
  const scheme = useColorScheme();
  const themeMode = useSettingsStore(s => s.themeMode);
  const themeAccent = useSettingsStore(s => s.themeAccent);

  const colors = useMemo(
    () => getThemeColors(themeMode, themeAccent, scheme as 'light' | 'dark' | null),
    [themeMode, themeAccent, scheme],
  );

  return (
    <ThemeContext.Provider value={colors}>{children}</ThemeContext.Provider>
  );
}
