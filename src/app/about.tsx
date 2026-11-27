import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ReaderTheme, useReaderTheme } from '../theme/reader';
import tafsirEdition from '../constants/tafsir-edition.json';
import { ScreenTransition } from '../components/ScreenTransition';

export default function AboutScreen() {
  const { theme: ui } = useReaderTheme();
  const styles = useMemo(() => createStyles(ui), [ui]);
  const router = useRouter();
  return <ScreenTransition><SafeAreaView style={styles.safe}>
    <Pressable onPress={() => router.canGoBack() ? router.back() : router.replace('/')} accessibilityRole="button" style={styles.back}><Text style={styles.backText}>‹ Back to Quran</Text></Pressable>
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>عن المصحف</Text>
      <Text style={styles.body}>A simple offline Quran: surahs, juz beginnings, and 604 mushaf pages.</Text>
      <Text style={styles.heading}>Mushaf artwork</Text>
      <Text style={styles.body}>Hafs narration, 604-page Madani layout. Quran calligraphy uses the King Fahd Complex's QPC V1 page glyphs and matching 1405H layout provided by the Quranic Universal Library. Complete source words are prepared as line images, preserving their glyph shapes and marks. Lines are spaced evenly for the screen height. Verses are not retyped.</Text>
      <Text selectable style={styles.link}>https://qul.tarteel.ai/resources/mushaf-layout/15</Text>
      <Text selectable style={styles.link}>https://qul.tarteel.ai/resources/font/238</Text>
      <Text selectable style={styles.link}>https://qurancomplex.gov.sa/mushaf-printing</Text>
      <Text style={styles.body}>Ayah numbers use Arabic-Indic digits from the verified verse references, centred inside equally sized blue circles. The digits use Noto Naskh Arabic. Wider numbers are scaled down to fit. Surah titles and the bismillah retain artwork from the Complex's official 1441 archive. Blue floral frames and number circles are added screen decoration.</Text>
      <Text style={styles.heading}>Navigation references</Text>
      <Text style={styles.body}>Surah, juz, and page references are derived from the bundled Al-Quran Cloud Uthmani dataset. Quran verse text is not typeset by this reader. Juz entries open the page containing the beginning; the listed verse identifies the precise start.</Text>
      <Text selectable style={styles.link}>https://api.alquran.cloud/v1/quran/quran-uthmani</Text>
      <Text style={styles.heading}>Tafsir</Text>
      <Text style={styles.body}>Long-pressing any ayah offers Al-Tafsir Al-Muyassar (التفسير الميسر), prepared by scholars at the King Fahd Glorious Quran Printing Complex, bundled offline verbatim from QuranEnc.com.</Text>
      <Text style={styles.body}>Source: {tafsirEdition.provider} · edition {tafsirEdition.version}. Publisher: {tafsirEdition.publisherAr}.</Text>
      <Text selectable style={styles.link}>{tafsirEdition.sourceUrl}</Text>
      <Text style={styles.body}>QuranEnc permits downloading and republication under its conditions: preserve the content and edition information; credit the publisher and QuranEnc; state the version; report observations to the source; follow source updates; and avoid inappropriate advertising. This app contains no advertisements.</Text>
      <Text selectable style={styles.link}>{tafsirEdition.termsUrl}</Text>
      <Text style={styles.heading}>Offline and private</Text>
      <Text style={styles.body}>All pages, tafsir, and interface fonts are bundled. No accounts, ads, analytics, or runtime downloads.</Text>
      <Text style={styles.body}>Your last page, page bookmarks, and appearance preference are saved locally on this device. Beige, white, and dark appearances change paper and ink colors while preserving the source glyph shapes.</Text>
      <Text style={styles.heading}>Developer and support</Text>
      <Text style={styles.body}>Serag Eldien Mahmoud</Text>
      <Text selectable style={styles.link}>serag.eldien.mahmoud@gmail.com</Text>
      <Pressable accessibilityRole="link" onPress={() => router.push('/privacy')} style={styles.back}>
        <Text style={styles.backText}>Privacy policy · سياسة الخصوصية</Text>
      </Pressable>
      <Text style={styles.heading}>Interface font</Text>
      <Text style={styles.body}>Amiri by Khaled Hosny and contributors, and Noto Naskh Arabic by the Noto Project Authors, both under SIL Open Font License 1.1. Surah labels and ayah digits use Noto Naskh Arabic. Quran word calligraphy uses the separate QPC page glyphs.</Text>
    </ScrollView>
  </SafeAreaView></ScreenTransition>;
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
