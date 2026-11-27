import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, BackHandler, Easing, FlatList, NativeScrollEvent, NativeSyntheticEvent,
  Pressable, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import navigation from '../constants/navigation.json';
import { readingPages } from '../constants/line-pages';
import type { ReadingArtworkPage as ReadingPage } from '../types/reading-artwork';
import { PAGE_COUNT, parsePageNumber } from '../utils/pages';
import { toArabicDigits as digits } from '../utils/digits';
import { ReaderTheme, useReaderTheme } from '../theme/reader';
import { useReadingPreferences } from '../state/ReadingPreferences';
import { AppearancePicker, BookmarkIcon, StorageNotice } from '../components/ReadingTools';
import { AyahActionMenu } from '../components/AyahActionMenu';
import { ReadingPageArtwork } from '../components/ReadingPageArtwork';
import { TafsirSheet } from '../components/TafsirSheet';
import { ScreenTransition } from '../components/ScreenTransition';
import { useReducedMotion } from '../utils/useReducedMotion';
import type { AyahRef } from '../utils/ayah-hit-test';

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
  const [zoom, setZoom] = useState(false);
  const [selectedAyah, setSelectedAyah] = useState<AyahRef | null>(null);
  const [tafsirOpen, setTafsirOpen] = useState(false);
  const reduced = useReducedMotion();
  const controlsOpacity = useRef(new Animated.Value(0)).current;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const pager = useRef<FlatList<ReadingPage>>(null);
  const pageRef = useRef(page);
  const pendingPage = useRef<number | null>(null);
  const [turning, setTurning] = useState(false);

  useEffect(() => { if (initial !== null && canSave) store.setLastPage(page); }, [page, initial, store, canSave]);

  useEffect(() => {
    const animation = Animated.timing(controlsOpacity, { toValue: controls ? 1 : 0,
      duration: reduced === false ? 220 : 0, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [controls, reduced, controlsOpacity]);

  useEffect(() => {
    if (initial !== null) {
      pendingPage.current = null; setTurning(false);
      pageRef.current = initial; setPage(initial); setZoom(false); setSelectedAyah(null); setTafsirOpen(false);
      pager.current?.scrollToIndex({ index: initial - 1, animated: false });
    }
  }, [initial]);

  const toggleControls = useCallback(() => {
    if (selectedAyah) { setSelectedAyah(null); setTafsirOpen(false); }
    else setControls(value => !value);
  }, [selectedAyah]);
  useFocusEffect(useCallback(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (selectedAyah) { setSelectedAyah(null); setTafsirOpen(false); return true; }
      if (zoom) { setZoom(false); return true; }
      if (controls) { setControls(false); return true; }
      return false;
    });
    return () => listener.remove();
  }, [selectedAyah, zoom, controls]));
  const handleSelectAyah = useCallback((ayah: AyahRef) => {
    setControls(false);
    setTafsirOpen(false);
    setSelectedAyah(ayah);
  }, []);
  const move = (delta: number) => {
    if (pendingPage.current !== null) return;
    const next = Math.max(1, Math.min(PAGE_COUNT, pageRef.current + delta));
    if (next === pageRef.current) return;
    setZoom(false); setSelectedAyah(null); setTafsirOpen(false);
    if (reduced === false) { pendingPage.current = next; setTurning(true); }
    else { pageRef.current = next; setPage(next); }
    pager.current?.scrollToIndex({ index: next - 1, animated: reduced === false });
  };
  const settlePage = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!size.width) return;
    const next = Math.max(1, Math.min(PAGE_COUNT,
      Math.round(Math.abs(event.nativeEvent.contentOffset.x) / size.width) + 1));
    if (pendingPage.current !== null && next !== pendingPage.current) return;
    pendingPage.current = null; setTurning(false);
    pageRef.current = next; setPage(next); setZoom(false); setSelectedAyah(null); setTafsirOpen(false);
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
  return <ScreenTransition><SafeAreaView style={styles.safe} edges={['left', 'right', 'top', 'bottom']}>
    <StatusBar hidden style={isDark ? 'light' : 'dark'} />
    <View testID="reader-safe-viewport" style={styles.viewport} onLayout={event => {
      const { width, height } = event.nativeEvent.layout;
      setSize(previous => previous.width === width && previous.height === height ? previous : { width, height });
    }}>
      {size.width > 0 && size.height > 0 && <FlatList
        // Remount on width changes so the native pager's offsets stay aligned.
        key={size.width} ref={pager} data={readingPages} horizontal inverted pagingEnabled
        scrollEnabled={!zoom} showsHorizontalScrollIndicator={false}
        initialScrollIndex={pageRef.current - 1}
        initialNumToRender={1} maxToRenderPerBatch={3} windowSize={3}
        extraData={{ size, zoom, page, selectedAyah }}
        keyExtractor={(_, index) => String(index + 1)}
        getItemLayout={(_, index) => ({ length: size.width, offset: size.width * index, index })}
        onMomentumScrollEnd={settlePage}
        scrollEventThrottle={16}
        onScroll={event => {
          if (pendingPage.current !== null && Math.abs(Math.abs(event.nativeEvent.contentOffset.x)
            - (pendingPage.current-1)*size.width) < 1) settlePage(event);
        }}
        onScrollBeginDrag={() => { pendingPage.current = null; setTurning(false); setSelectedAyah(null); setTafsirOpen(false); }}
        renderItem={({ item, index }) => <ReadingPageArtwork artwork={item} page={index + 1}
          size={size} zoom={zoom && index + 1 === page}
          selectedAyah={index + 1 === page ? selectedAyah : null}
          onTap={toggleControls} onSelectAyah={handleSelectAyah} />}
      />}
      {/* Absolute overlays must be children of the inset viewport. Positioning
          them on SafeAreaView itself puts top/bottom: 0 inside system cutouts. */}
    <Animated.View pointerEvents={controls ? 'auto' : 'none'} accessibilityElementsHidden={!controls} aria-hidden={!controls}
      importantForAccessibility={controls ? 'auto' : 'no-hide-descendants'}
      style={[styles.toolbar, { opacity: controlsOpacity,
        transform: [{ translateY: controlsOpacity.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] }) }] }]}>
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
    </Animated.View>
    <Animated.View pointerEvents={controls ? 'auto' : 'none'} accessibilityElementsHidden={!controls} aria-hidden={!controls}
      importantForAccessibility={controls ? 'auto' : 'no-hide-descendants'}
      style={[styles.footer, { opacity: controlsOpacity,
        transform: [{ translateY: controlsOpacity.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>
      <View style={styles.navigation}>
        <Pressable accessibilityRole="button" accessibilityLabel="Next page" disabled={page === PAGE_COUNT || turning}
          onPress={() => move(1)} style={[styles.pageButton, page === PAGE_COUNT && styles.disabled]}>
          <Text style={styles.label}>‹ التالية</Text>
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.pageNumber}>{digits(page)} / {digits(PAGE_COUNT)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous page" disabled={page === 1 || turning}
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
        accessibilityState={{ selected: preferences.bookmarks.includes(page) }} disabled={!canSave || turning}
        onPress={() => store.toggleBookmark(page)} style={styles.bookmarkButton}>
        <BookmarkIcon color={ui.green} filled={preferences.bookmarks.includes(page)} />
        <Text style={styles.zoomLabel}>{preferences.bookmarks.includes(page) ? 'إزالة العلامة' : 'حفظ علامة'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={zoom ? 'Fit full page' : 'Enlarge page'} disabled={turning}
        onPress={() => setZoom(value => !value)} style={styles.zoomButton}>
        <Text style={styles.zoomLabel}>{zoom ? 'تصغير' : 'تكبير'}</Text>
      </Pressable>
      </View>
    </Animated.View>
    <AyahActionMenu
      ayah={tafsirOpen ? null : selectedAyah}
      onOpenTafsir={() => setTafsirOpen(true)}
      onClose={() => { setTafsirOpen(false); setSelectedAyah(null); }}
    />
    <TafsirSheet
      ayah={tafsirOpen ? selectedAyah : null}
      viewportHeight={size.height}
      onClose={() => { setTafsirOpen(false); setSelectedAyah(null); }}
      onSelectAyah={(next) => { setSelectedAyah(next); setTafsirOpen(true); }}
    />
    </View>
    <AppearancePicker visible={appearanceOpen} onClose={() => setAppearanceOpen(false)} />
  </SafeAreaView></ScreenTransition>;
}

const createStyles = (ui: ReaderTheme) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: ui.paper },
  toolbar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: ui.background, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: ui.border },
  button: { minWidth: 64, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  label: { fontFamily: ui.arabic, fontSize: 19, color: ui.green, lineHeight: 34 },
  heading: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  surah: { fontFamily: ui.surahArabic, fontSize: 20, lineHeight: 38, color: ui.ink, textAlign: 'center', writingDirection: 'rtl' },
  meta: { fontFamily: ui.arabic, fontSize: 14, color: ui.muted, lineHeight: 22 },
  viewport: { flex: 1, overflow: 'hidden' },
  page: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: ui.background, borderTopWidth: StyleSheet.hairlineWidth, borderColor: ui.border, paddingHorizontal: 8 },
  navigation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  pageButton: { minWidth: 90, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  zoomButton: { flex: 1, minHeight: 56, minWidth: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, paddingVertical: 4 },
  readingTools: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'stretch', gap: 4, paddingVertical: 6 },
  bookmarkButton: { flex: 1, minWidth: 0, minHeight: 56, flexDirection: 'row-reverse', gap: 6, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 4 },
  zoomLabel: { fontFamily: ui.surahArabic, fontSize: 18, lineHeight: 36, includeFontPadding: true,
    paddingVertical: 2, flexShrink: 1, textAlign: 'center', writingDirection: 'rtl', color: ui.green },
  disabled: { opacity: 0.3 },
  pageNumber: { fontFamily: ui.arabic, fontSize: 18, color: ui.muted, writingDirection: 'ltr' },
});
