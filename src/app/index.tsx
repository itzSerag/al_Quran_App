import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import navigation from '../constants/navigation.json';
import { toArabicDigits as digits } from '../utils/digits';
import { parsePageNumber } from '../utils/pages';
import { ReaderTheme, useReaderTheme } from '../theme/reader';
import { useReadingPreferences } from '../state/ReadingPreferences';
import { AppearanceIcon, AppearancePicker, BookmarkIcon, BookmarksPanel, StorageNotice } from '../components/ReadingTools';
import { BrandMark } from '../components/BrandMark';
import { ScreenTransition } from '../components/ScreenTransition';
import { useReducedMotion } from '../utils/useReducedMotion';

type Tab = 'surahs' | 'juz' | 'pages';
const tabs: { key: Tab; label: string; english: string }[] = [
  { key: 'surahs', label: 'السور', english: 'Surahs' },
  { key: 'juz', label: 'الأجزاء', english: 'Juz' },
  { key: 'pages', label: 'الصفحات', english: 'Pages' },
];

export default function IndexScreen() {
  const { theme: ui } = useReaderTheme();
  const styles = useMemo(() => createStyles(ui), [ui]);
  const { preferences } = useReadingPreferences();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('surahs');
  const reduced = useReducedMotion();
  const tabOpacity = useRef(new Animated.Value(1)).current;
  const changingTab = useRef(false);
  useEffect(() => {
    const animation = Animated.timing(tabOpacity, { toValue: 1, duration: reduced === false ? 180 : 0,
      easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start(() => { changingTab.current = false; });
    return () => animation.stop();
  }, [tab, reduced, tabOpacity]);
  const selectTab = (next: Tab) => {
    if (tab === next || changingTab.current) return;
    changingTab.current = true;
    Animated.timing(tabOpacity, { toValue: 0, duration: reduced === false ? 90 : 0, useNativeDriver: true })
      .start(({ finished }) => { if (finished) setTab(next); else changingTab.current = false; });
  };
  const [pageInput, setPageInput] = useState('');
  const [error, setError] = useState('');
  const openPage = (page: number) => router.push({ pathname: './reader', params: { page } });
  const jump = () => {
    const page = parsePageNumber(pageInput);
    if (page === null) { setError('أدخل رقم صفحة من ١ إلى ٦٠٤'); return; }
    setError(''); openPage(page);
  };
  return (
    <ScreenTransition><SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.topBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="About the Quran edition and sources"
            onPress={() => router.push('./about')} style={styles.info}>
            <Text style={styles.infoText}>i</Text>
          </Pressable>
          <View style={styles.tools}>
            <Pressable accessibilityRole="button" accessibilityLabel="Appearance" onPress={() => setAppearanceOpen(true)} style={styles.info}>
              <AppearanceIcon color={ui.green} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Bookmarks, ${preferences.bookmarks.length} saved pages`}
              onPress={() => setBookmarksOpen(true)} style={styles.info}>
              <BookmarkIcon color={ui.green} filled={preferences.bookmarks.length > 0} />
            </Pressable>
          </View>
          </View>
          <View style={styles.brandRow}>
            <View style={styles.brandCopy}>
              <Text style={styles.title}>القرآن الكريم</Text>
              <Text style={styles.subtitle}>رواية حفص عن عاصم · مصحف المدينة</Text>
            </View>
            <BrandMark size={62} />
          </View>
        </View>
        <StorageNotice />
        {preferences.lastPage !== null && <Pressable accessibilityRole="button"
          accessibilityLabel={`Continue reading page ${preferences.lastPage}`}
          onPress={() => openPage(preferences.lastPage!)} style={styles.continueCard}>
          <Text style={styles.continuePage}>الصفحة {digits(preferences.lastPage)}</Text>
          <View style={styles.continueDetails}>
            <Text style={styles.continueLabel}>متابعة القراءة</Text>
            <Text style={styles.continueSurah}>{navigation.surahs[navigation.pages[preferences.lastPage - 1].surah - 1].nameAr}</Text>
          </View>
        </Pressable>}
        <View accessibilityRole="tablist" style={styles.tabs}>
          {tabs.map(item => (
            <Pressable key={item.key} accessibilityRole="tab" accessibilityState={{ selected: tab === item.key }} aria-selected={tab === item.key}
              accessibilityLabel={item.english} onPress={() => selectTab(item.key)}
              style={[styles.tab, tab === item.key && styles.activeTab]}>
              <Text style={[styles.tabArabic, tab === item.key && styles.activeText]}>{item.label}</Text>
              <Text style={[styles.tabEnglish, tab === item.key && styles.activeText]}>{item.english}</Text>
            </Pressable>
          ))}
        </View>
        <Animated.View style={{ flex: 1, opacity: tabOpacity }}>
        {tab === 'surahs' && (
          <FlatList data={navigation.surahs} keyExtractor={s => String(s.id)} contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <Pressable accessibilityRole="button" accessibilityLabel={`${item.nameEn}, page ${item.page}`}
                onPress={() => openPage(item.page)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                <Text style={styles.pageNumber}>{digits(item.page)}</Text>
                <View style={styles.rowName}>
                  <Text style={styles.arabicName}>{item.nameAr}</Text>
                  <Text style={styles.rowMeta}>{item.nameEn} · {item.ayahCount} ayahs</Text>
                </View>
                <View style={styles.number}><Text style={styles.numberText}>{digits(item.id)}</Text></View>
              </Pressable>
            )} />
        )}
        {tab === 'juz' && (
          <FlatList data={navigation.juz} keyExtractor={j => String(j.id)} contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <Pressable accessibilityRole="button" accessibilityLabel={`Juz ${item.id}, page ${item.page}`}
                onPress={() => openPage(item.page)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                <Text style={styles.pageNumber}>{digits(item.page)}</Text>
                <View style={styles.rowName}>
                  <Text style={styles.arabicName}>الجزء {digits(item.id)}</Text>
                  <Text style={styles.juzMeta}>{navigation.surahs[item.surah - 1].nameAr} · الآية {digits(item.ayah)}</Text>
                </View>
                <View style={styles.number}><Text style={styles.numberText}>{digits(item.id)}</Text></View>
              </Pressable>
            )} />
        )}
        {tab === 'pages' && (
          <View style={styles.pages}>
            <View style={styles.jump}>
              <Pressable accessibilityRole="button" onPress={jump} style={styles.goButton}><Text style={styles.goText}>انتقال</Text></Pressable>
              <TextInput accessibilityLabel="Page number, 1 to 604" placeholder="رقم الصفحة · ١–٦٠٤"
                placeholderTextColor={ui.muted} keyboardType="number-pad" returnKeyType="go" value={pageInput}
                onChangeText={value => { setPageInput(value); setError(''); }} onSubmitEditing={jump} style={styles.input} maxLength={6} />
            </View>
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <FlatList data={navigation.pages} numColumns={4} columnWrapperStyle={{ flexDirection: 'row-reverse' }} keyExtractor={p => String(p.page)} contentContainerStyle={styles.grid}
              renderItem={({ item }) => (
                <Pressable accessibilityRole="button" accessibilityLabel={`Page ${item.page}`}
                  onPress={() => openPage(item.page)} style={({ pressed }) => [styles.pageCell, pressed && styles.pressed]}>
                  <Text style={styles.cellNumber}>{digits(item.page)}</Text>
                  <Text style={styles.cellMeta}>جزء {digits(item.juz)}{item.endJuz !== item.juz ? `–${digits(item.endJuz)}` : ''}</Text>
                </Pressable>
              )} />
          </View>
        )}
        </Animated.View>
      </View>
      <AppearancePicker visible={appearanceOpen} onClose={() => setAppearanceOpen(false)} />
      <BookmarksPanel visible={bookmarksOpen} onClose={() => setBookmarksOpen(false)} onOpenPage={openPage} />
    </SafeAreaView></ScreenTransition>
  );
}

const createStyles = (ui: ReaderTheme) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: ui.background },
  container: { flex: 1, width: '100%', maxWidth: 680, alignSelf: 'center' },
  header: { paddingTop: 4, paddingBottom: 12, paddingHorizontal: 20, alignItems: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' },
  tools: { flexDirection: 'row', gap: 4 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 10 },
  brandCopy: { alignItems: 'flex-end' },
  info: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  continueCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 20, marginBottom: 12, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: ui.selected },
  continueDetails: { flex: 1, alignItems: 'flex-end' },
  continueLabel: { fontFamily: ui.arabic, fontSize: 20, lineHeight: 32, color: ui.green },
  continueSurah: { fontFamily: ui.surahArabic, fontSize: 16, lineHeight: 30, color: ui.muted },
  continuePage: { fontFamily: ui.arabic, fontSize: 18, lineHeight: 30, color: ui.green },
  infoText: { fontSize: 18, color: ui.muted, borderColor: ui.border, borderWidth: 1, borderRadius: 12, width: 24, height: 24, textAlign: 'center' },
  title: { fontFamily: ui.arabic, color: ui.green, fontSize: 32, lineHeight: 48 },
  subtitle: { fontFamily: ui.arabic, fontSize: 14, lineHeight: 26, color: ui.muted, writingDirection: 'rtl' },
  tabs: { flexDirection: 'row-reverse', marginHorizontal: 20, borderBottomWidth: 1, borderColor: ui.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderBottomWidth: 2, borderColor: 'transparent' },
  activeTab: { borderColor: ui.green },
  tabArabic: { fontFamily: ui.arabic, fontSize: 21, lineHeight: 32, color: ui.muted },
  tabEnglish: { fontSize: 11, lineHeight: 18, color: ui.muted },
  activeText: { color: ui.green },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  row: { flexDirection: 'row', minHeight: 92, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center', gap: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: ui.border },
  pressed: { backgroundColor: ui.selected },
  pageNumber: { fontFamily: ui.arabic, fontSize: 19, color: ui.muted, minWidth: 35, textAlign: 'center' },
  rowName: { flex: 1, alignItems: 'flex-end' },
  arabicName: { fontFamily: ui.surahArabic, fontSize: 25, lineHeight: 46, includeFontPadding: true, color: ui.ink, writingDirection: 'rtl', textAlign: 'right' },
  rowMeta: { color: ui.muted, fontSize: 12, lineHeight: 20, textAlign: 'right' },
  juzMeta: { fontFamily: ui.surahArabic, color: ui.muted, fontSize: 16, lineHeight: 30, textAlign: 'right', writingDirection: 'rtl' },
  number: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: ui.selected },
  numberText: { fontFamily: ui.arabic, fontSize: 18, lineHeight: 30, color: ui.green },
  pages: { flex: 1 },
  jump: { flexDirection: 'row', margin: 20, gap: 10 },
  input: { flex: 1, borderWidth: 1, borderColor: ui.border, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 8, fontFamily: ui.arabic, fontSize: 18, textAlign: 'right', color: ui.ink },
  goButton: { justifyContent: 'center', paddingHorizontal: 22, minHeight: 48, borderRadius: 6, backgroundColor: ui.green },
  goText: { fontFamily: ui.arabic, fontSize: 19, color: ui.onAccent },
  error: { fontFamily: ui.arabic, textAlign: 'right', color: ui.danger, marginHorizontal: 20, marginBottom: 12 },
  grid: { paddingHorizontal: 14, paddingBottom: 20 },
  pageCell: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 84, margin: 5, borderWidth: 1, borderColor: ui.border, borderRadius: 5 },
  cellNumber: { fontFamily: ui.arabic, fontSize: 24, lineHeight: 38, color: ui.ink },
  cellMeta: { fontFamily: ui.arabic, fontSize: 14, lineHeight: 24, color: ui.muted },
});
