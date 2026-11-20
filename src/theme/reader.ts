import { useReadingPreferences } from '../state/ReadingPreferences';
import { Appearance } from '../state/reading-store';

export interface ReaderTheme {
  background: string; paper: string; ink: string; muted: string; green: string;
  border: string; selected: string; arabic: string; onAccent: string; danger: string;
}
export const appearances: { id: Appearance; label: string; english: string }[] = [
  { id: 'beige', label: 'بيج', english: 'Beige' },
  { id: 'white', label: 'أبيض', english: 'White' },
  { id: 'dark', label: 'داكن', english: 'Dark' },
];
export const readerThemes: Record<Appearance, ReaderTheme> = {
  beige: {
  background: '#F3EBDD', paper: '#F3EBDD', ink: '#23372F', muted: '#6E7167',
  green: '#235C48', border: '#DDD2BE', selected: '#E9E2D2', arabic: 'Amiri_400Regular',
  onAccent: '#FFFFFF', danger: '#9B3329',
  },
  white: {
    background: '#FFFFFF', paper: '#FFFFFF', ink: '#23372F', muted: '#667168',
    green: '#235C48', border: '#DEE4DE', selected: '#EEF3EE', arabic: 'Amiri_400Regular',
    onAccent: '#FFFFFF', danger: '#9B3329',
  },
  dark: {
    background: '#19211D', paper: '#19211D', ink: '#F1EBDD', muted: '#BAC1B7',
    green: '#AFD2B8', border: '#414C43', selected: '#2C3930', arabic: 'Amiri_400Regular',
    onAccent: '#19211D', danger: '#FFB4A9',
  },
};
export const ui = readerThemes.beige;
export function useReaderTheme() {
  const { preferences } = useReadingPreferences();
  return { theme: readerThemes[preferences.appearance], isDark: preferences.appearance === 'dark' };
}
