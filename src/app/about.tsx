import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ReaderTheme, useReaderTheme } from '../theme/reader';

export default function AboutScreen() {
  const { theme: ui } = useReaderTheme();
  const styles = useMemo(() => createStyles(ui), [ui]);
  const router = useRouter();
  return <SafeAreaView style={styles.safe}>
    <Pressable onPress={() => router.canGoBack() ? router.back() : router.replace('/')} accessibilityRole="button" style={styles.back}><Text style={styles.backText}>‹ Back to Quran</Text></Pressable>
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>عن المصحف</Text>
      <Text style={styles.body}>A simple offline Quran: surahs, juz beginnings, and 604 mushaf pages.</Text>
      <Text style={styles.heading}>Mushaf artwork</Text>
      <Text style={styles.body}>Hafs narration. Official Madani artwork from the King Fahd Glorious Quran Printing Complex, 1441 archive. Pages retain the source calligraphy, diacritics, verse markers, and layout. Only blank outer margins are removed; the artwork is rendered to lossless WebP images.</Text>
      <Text selectable style={styles.link}>https://qurancomplex.gov.sa/mushaf-printing</Text>
      <Text style={styles.heading}>Navigation references</Text>
      <Text style={styles.body}>Surah, juz, and page references are derived from the bundled Al-Quran Cloud Uthmani dataset. Quran verse text is not typeset by this reader. Juz entries open the page containing the beginning; the listed verse identifies the precise start.</Text>
      <Text selectable style={styles.link}>https://api.alquran.cloud/v1/quran/quran-uthmani</Text>
      <Text style={styles.heading}>Offline and private</Text>
      <Text style={styles.body}>All pages and interface fonts are bundled. No accounts, ads, analytics, or runtime downloads.</Text>
      <Text style={styles.body}>Your last page, page bookmarks, and appearance preference are saved only on this device. The dark appearance changes the interface and surrounding background; the original Quran artwork keeps its source colors.</Text>
      <Text style={styles.heading}>Interface font</Text>
      <Text style={styles.body}>Amiri by Khaled Hosny and contributors, SIL Open Font License 1.1. This font is used for navigation labels; the Quran pages use their original artwork.</Text>
    </ScrollView>
  </SafeAreaView>;
}
const createStyles = (ui: ReaderTheme) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: ui.background },
  back: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 24 },
  backText: { fontSize: 16, color: ui.green },
  content: { padding: 24, maxWidth: 680, alignSelf: 'center' },
  title: { fontFamily: ui.arabic, fontSize: 32, lineHeight: 52, color: ui.green, textAlign: 'right' },
  heading: { fontSize: 18, fontWeight: '600', color: ui.ink, marginTop: 24, marginBottom: 8 },
  body: { fontSize: 16, lineHeight: 26, color: ui.ink },
  link: { fontSize: 13, lineHeight: 22, color: ui.green, marginTop: 8 },
});
