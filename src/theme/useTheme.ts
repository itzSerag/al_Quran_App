import { useColorScheme } from 'react-native';
import { palette, ThemeColors } from './colors';

export function useTheme(): {
  theme: ThemeColors;
  isDark: boolean;
  colorScheme: 'light' | 'dark';
} {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return {
    theme: isDark ? palette.dark : palette.light,
    isDark,
    colorScheme: isDark ? 'dark' : 'light',
  };
}
