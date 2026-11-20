import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo, FlatList, Image, NativeScrollEvent, NativeSyntheticEvent,
  Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import navigation from '../constants/navigation.json';
import { mushafPages } from '../constants/mushaf-pages';
import { PAGE_COUNT, parsePageNumber } from '../utils/pages';
import { toArabicDigits as digits } from '../utils/digits';
import { ReaderTheme, useReaderTheme } from '../theme/reader';
import { useReadingPreferences } from '../state/ReadingPreferences';
import { AppearancePicker, BookmarkIcon, StorageNotice } from '../components/ReadingTools';

type Artwork = (typeof mushafPages)[number];

function PageArtwork({ artwork, page, size, zoom, onTap }: {
  artwork: Artwork; page: number; size: { width: number; height: number };
  zoom: boolean; onTap: () => void;
}) {
  const { theme: ui } = useReaderTheme();
  const styles = useMemo(() => createStyles(ui), [ui]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const width = Math.min(size.width, size.height * artwork.width / artwork.height);
  const imageWidth = zoom ? Math.max(width, size.width) * 1.6 : width;
  const image = <Image key={attempt} source={artwork.source} resizeMode="contain" fadeDuration={0}
    accessibilityLabel={`Mushaf page ${page}`}
    onError={() => setFailed(true)}
    style={{ width: imageWidth, height: imageWidth * artwork.height / artwork.width }} />;

  if (failed) return <View style={[styles.page, size]}>
    <Text style={styles.label}>تعذر عرض الصفحة</Text>
    <Pressable accessibilityRole="button" style={styles.button}
      onPress={() => { setFailed(false); setAttempt(n => n + 1); }}>
      <Text style={styles.label}>إعادة المحاولة</Text>
    </Pressable>
  </View>;

  return <View style={[styles.page, size]}>
    {zoom ? <ScrollView contentContainerStyle={styles.zoomVertical}>
      <ScrollView horizontal contentContainerStyle={styles.zoomHorizontal}>
        <Pressable onPress={onTap} accessibilityRole="button" accessibilityLabel="Show or hide reading controls">{image}</Pressable>
      </ScrollView>
    </ScrollView> : <Pressable onPress={onTap} accessibilityRole="button"
      accessibilityLabel={`Mushaf page ${page}. Tap to show or hide reading controls.`}
      style={styles.page}>{image}</Pressable>}
  </View>;
}

export default function ReaderScreen() {
  const { theme: ui, isDark } = useReaderTheme();
  const styles = useMemo(() => createStyles(ui), [ui]);
  const { preferences, store, canSave } = useReadingPreferences();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const params = useLocalSearchParams<{ page?: string }>();
  const router = useRouter();
  const initial = parsePageNumber(params.page);
  const [page, setPage] = useState(initial ?? 1);
  const [controls, setControls] = useState(false);
  const [hint, setHint] = useState(true);
  const [zoom, setZoom] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const pager = useRef<FlatList<Artwork>>(null);
  const pageRef = useRef(page);

  useEffect(() => { if (initial !== null && canSave) store.setLastPage(page); }, [page, initial, store, canSave]);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const timer = setTimeout(() => setHint(false), 3500);
    return () => { mounted = false; subscription.remove(); clearTimeout(timer); };
  }, []);

  useEffect(() => {
    if (initial !== null) {
      pageRef.current = initial; setPage(initial); setZoom(false);
      pager.current?.scrollToIndex({ index: initial - 1, animated: false });
    }
  }, [initial]);

  const toggleControls = useCallback(() => { setHint(false); setControls(value => !value); }, []);
  const move = (delta: number) => {
    const next = Math.max(1, Math.min(PAGE_COUNT, pageRef.current + delta));
    if (next === pageRef.current) return;
    setZoom(false); setHint(false); pageRef.current = next; setPage(next);
    pager.current?.scrollToIndex({ index: next - 1, animated: !reduceMotion });
  };
  const settlePage = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!size.width) return;
    const next = Math.max(1, Math.min(PAGE_COUNT,
      Math.round(Math.abs(event.nativeEvent.contentOffset.x) / size.width) + 1));
    pageRef.current = next; setPage(next); setZoom(false); setHint(false);
  };

  if (initial === null) return <SafeAreaView style={styles.safe}>
    <View style={styles.page}>
      <Text style={styles.label}>رقم الصفحة غير صحيح</Text>
      <Pressable onPress={() => router.replace('/')} style={styles.button} accessibilityRole="button">
        <Text style={styles.label}>الفهرس</Text>
      </Pressable>
    </View>
  </SafeAreaView>;

  const metadata = navigation.pages[page - 1];
  return <SafeAreaView style={styles.safe} edges={controls ? undefined : ['left', 'right', 'bottom']}>
    <StatusBar hidden={!controls} style={isDark ? 'light' : 'dark'} />
    {controls && <View style={styles.toolbar}>
      <Pressable accessibilityRole="button" accessibilityLabel="Return to index"
        onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={styles.button}>
        <Text style={styles.label}>الفهرس</Text>
      </Pressable>
      <View style={styles.heading}>
        <Text style={styles.surah}>{navigation.surahs[metadata.surah - 1].nameAr}
          {metadata.endSurah !== metadata.surah ? ` – ${navigation.surahs[metadata.endSurah - 1].nameAr}` : ''}</Text>
        <Text style={styles.meta}>الجزء {digits(metadata.juz)}
          {metadata.endJuz !== metadata.juz ? ` – ${digits(metadata.endJuz)}` : ''}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Hide reading controls"
        onPress={toggleControls} style={styles.button}><Text style={styles.label}>إخفاء</Text></Pressable>
    </View>}
    <View style={styles.viewport} onLayout={event => {
      const { width, height } = event.nativeEvent.layout;
      setSize(previous => previous.width === width && previous.height === height ? previous : { width, height });
    }}>
      {size.width > 0 && size.height > 0 && <FlatList
        // Remount on width changes so the native pager's offsets stay aligned.
        key={size.width} ref={pager} data={mushafPages} horizontal inverted pagingEnabled
        scrollEnabled={!zoom} showsHorizontalScrollIndicator={false}
        initialScrollIndex={pageRef.current - 1}
        initialNumToRender={1} maxToRenderPerBatch={3} windowSize={3}
        extraData={{ size, zoom, page }}
        keyExtractor={(_, index) => String(index + 1)}
        getItemLayout={(_, index) => ({ length: size.width, offset: size.width * index, index })}
        onMomentumScrollEnd={settlePage}
        onScrollBeginDrag={() => setHint(false)}
        renderItem={({ item, index }) => <PageArtwork artwork={item} page={index + 1}
          size={size} zoom={zoom && index + 1 === page} onTap={toggleControls} />}
      />}
      {hint && !controls && <View pointerEvents="none" style={styles.hint}>
        <Text style={styles.hintText}>اضغط لإظهار الأدوات</Text>
      </View>}
    </View>
    {controls && <View style={styles.footer}>
      <View style={styles.navigation}>
        <Pressable accessibilityRole="button" accessibilityLabel="Next page" disabled={page === PAGE_COUNT}
          onPress={() => move(1)} style={[styles.pageButton, page === PAGE_COUNT && styles.disabled]}>
          <Text style={styles.label}>‹ التالية</Text>
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.pageNumber}>{digits(page)} / {digits(PAGE_COUNT)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous page" disabled={page === 1}
          onPress={() => move(-1)} style={[styles.pageButton, page === 1 && styles.disabled]}>
          <Text style={styles.label}>السابقة ›</Text>
        </Pressable>
      </View>
      <StorageNotice />
      <View style={styles.readingTools}>
      <Pressable accessibilityRole="button" accessibilityLabel="Appearance" onPress={() => setAppearanceOpen(true)} style={styles.zoomButton}>
        <Text style={styles.zoomLabel}>المظهر</Text>
      </Pressable>
      <Pressable accessibilityRole="button"
        accessibilityLabel={preferences.bookmarks.includes(page) ? `Remove bookmark for page ${page}` : `Bookmark page ${page}`}
        accessibilityState={{ selected: preferences.bookmarks.includes(page) }} disabled={!canSave}
        onPress={() => store.toggleBookmark(page)} style={styles.bookmarkButton}>
        <BookmarkIcon color={ui.green} filled={preferences.bookmarks.includes(page)} />
        <Text style={styles.zoomLabel}>{preferences.bookmarks.includes(page) ? 'إزالة العلامة' : 'حفظ علامة'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={zoom ? 'Fit full page' : 'Enlarge page'}
        onPress={() => setZoom(value => !value)} style={styles.zoomButton}>
        <Text style={styles.zoomLabel}>{zoom ? 'تصغير' : 'تكبير'}</Text>
      </Pressable>
      </View>
    </View>}
    <AppearancePicker visible={appearanceOpen} onClose={() => setAppearanceOpen(false)} />
  </SafeAreaView>;
}

const createStyles = (ui: ReaderTheme) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: ui.paper },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: ui.border },
  button: { minWidth: 64, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  label: { fontFamily: ui.arabic, fontSize: 19, color: ui.green, lineHeight: 34 },
  heading: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  surah: { fontFamily: ui.arabic, fontSize: 20, lineHeight: 32, color: ui.ink, textAlign: 'center', writingDirection: 'rtl' },
  meta: { fontFamily: ui.arabic, fontSize: 14, color: ui.muted, lineHeight: 22 },
  viewport: { flex: 1 },
  page: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  zoomVertical: { flexGrow: 1, justifyContent: 'center' },
  zoomHorizontal: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: ui.border, paddingHorizontal: 8 },
  navigation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  pageButton: { minWidth: 90, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  zoomButton: { alignSelf: 'center', minHeight: 44, minWidth: 80, alignItems: 'center', justifyContent: 'center' },
  readingTools: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 4 },
  bookmarkButton: { minHeight: 48, flexDirection: 'row-reverse', gap: 6, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  zoomLabel: { fontFamily: ui.arabic, fontSize: 17, lineHeight: 28, color: ui.green },
  disabled: { opacity: 0.3 },
  pageNumber: { fontFamily: ui.arabic, fontSize: 18, color: ui.muted, writingDirection: 'ltr' },
  hint: { position: 'absolute', bottom: 20, alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 4, borderRadius: 20, backgroundColor: ui.selected },
  hintText: { fontFamily: ui.arabic, fontSize: 16, lineHeight: 30, color: ui.green },
});
