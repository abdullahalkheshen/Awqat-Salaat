import {useColorScheme} from 'react-native';
import {ThemeMode, ThemeAccent} from '../../core/models/settings';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceVariant: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentLight: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  cardBackground: string;
}

const ACCENT_COLORS: Record<ThemeAccent, {main: string; light: string}> = {
  [ThemeAccent.Gold]: {main: '#D4A843', light: '#F5E6B8'},
  [ThemeAccent.Blue]: {main: '#4A90D9', light: '#B8D4F0'},
  [ThemeAccent.Green]: {main: '#4CAF50', light: '#C8E6C9'},
  [ThemeAccent.Red]: {main: '#E53935', light: '#FFCDD2'},
  [ThemeAccent.Yellow]: {main: '#FBC02D', light: '#FFF9C4'},
  [ThemeAccent.Teal]: {main: '#009688', light: '#B2DFDB'},
  [ThemeAccent.Orange]: {main: '#FF9800', light: '#FFE0B2'},
  [ThemeAccent.Purple]: {main: '#9C27B0', light: '#E1BEE7'},
  [ThemeAccent.Pink]: {main: '#E91E63', light: '#F8BBD0'},
};

export const lightTheme = (accent: ThemeAccent): ThemeColors => ({
  background: '#F5F5F5',
  surface: '#FFFFFF',
  surfaceVariant: '#F0F0F0',
  text: '#1A1A1A',
  textSecondary: '#4A4A4A',
  textMuted: '#8A8A8A',
  accent: ACCENT_COLORS[accent].main,
  accentLight: ACCENT_COLORS[accent].light,
  border: '#E0E0E0',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  cardBackground: '#FFFFFF',
});

export const darkTheme = (accent: ThemeAccent): ThemeColors => ({
  background: '#121212',
  surface: '#1E1E1E',
  surfaceVariant: '#2C2C2C',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  textMuted: '#6A6A6A',
  accent: ACCENT_COLORS[accent].main,
  accentLight: ACCENT_COLORS[accent].light,
  border: '#333333',
  success: '#66BB6A',
  warning: '#FFA726',
  error: '#EF5350',
  cardBackground: '#1E1E1E',
});

export function getThemeColors(mode: ThemeMode, accent: ThemeAccent, systemScheme: 'light' | 'dark' | null | undefined): ThemeColors {
  const isDark =
    mode === ThemeMode.Dark ||
    (mode === ThemeMode.Auto && systemScheme === 'dark');
  return isDark ? darkTheme(accent) : lightTheme(accent);
}
