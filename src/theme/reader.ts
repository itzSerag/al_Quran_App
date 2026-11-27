import { useReadingAppearance } from '../state/ReadingPreferences';
import { Appearance } from '../state/reading-store';

export interface ReaderTheme {
  background: string; paper: string; ink: string; muted: string; green: string;
  quranInk: string; quranAccent: string;
  border: string; selected: string; arabic: string; surahArabic: string; onAccent: string; danger: string;
}
export const appearances: { id: Appearance; label: string; english: string }[] = [
  { id: 'beige', label: 'بيج', english: 'Beige' },
  { id: 'white', label: 'أبيض', english: 'White' },
  { id: 'dark', label: 'داكن', english: 'Dark' },
];
export const readerThemes: Record<Appearance, ReaderTheme> = {
  beige: {
  background: '#F3EBDD', paper: '#F7F3E9', ink: '#23372F', muted: '#6E7167',
  quranInk: '#191916', quranAccent: '#356FC2',
  green: '#235C48', border: '#DDD2BE', selected: '#E9E2D2', arabic: 'Amiri_400Regular',
  surahArabic: 'NotoNaskhArabic', onAccent: '#FFFFFF', danger: '#9B3329',
  },
  white: {
    background: '#FFFFFF', paper: '#FFFFFF', ink: '#23372F', muted: '#667168',
    quranInk: '#191916', quranAccent: '#356FC2',
    green: '#235C48', border: '#DEE4DE', selected: '#EEF3EE', arabic: 'Amiri_400Regular',
    surahArabic: 'NotoNaskhArabic', onAccent: '#FFFFFF', danger: '#9B3329',
  },
  dark: {
    background: '#19211D', paper: '#19211D', ink: '#F1EBDD', muted: '#BAC1B7',
    quranInk: '#F1EBDD', quranAccent: '#8CB8FF',
    green: '#AFD2B8', border: '#414C43', selected: '#2C3930', arabic: 'Amiri_400Regular',
    surahArabic: 'NotoNaskhArabic', onAccent: '#19211D', danger: '#FFB4A9',
  },
};
export const ui = readerThemes.beige;
export function useReaderTheme() {
  const appearance = useReadingAppearance();
  return { theme: readerThemes[appearance], isDark: appearance === 'dark' };
}
