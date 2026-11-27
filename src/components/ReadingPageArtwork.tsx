import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ReadingArtworkPage } from '../types/reading-artwork';
import navigation from '../constants/navigation.json';
import { ReaderTheme, useReaderTheme } from '../theme/reader';
import { readingLayout, sourceBandTop } from '../utils/reading-layout';
import { linePageLayout } from '../utils/line-page-layout';
import { toArabicDigits as digits } from '../utils/digits';
import { useReducedMotion } from '../utils/useReducedMotion';
import { SurahTitleFrame } from './SurahTitleFrame';
import { AyahNumberArtwork } from './AyahNumberArtwork';
import { AyahRef, getAyahHighlightRects, hitTestAyah } from '../utils/ayah-hit-test';

export const ReadingPageArtwork = React.memo(function ReadingPageArtwork({ artwork, page, size, zoom, selectedAyah, onTap, onSelectAyah }: {
  artwork: ReadingArtworkPage; page: number; size: { width: number; height: number }; zoom: boolean;
  selectedAyah?: AyahRef | null; onTap: () => void; onSelectAyah?: (ayah: AyahRef) => void;
}) {
  const { theme } = useReaderTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const reduced = useReducedMotion();
  const inkOpacity = useRef(new Animated.Value(0)).current;
  const width = size.width * (zoom ? 1.6 : 1);
  const height = size.height * (zoom ? 1.6 : 1);
  const sourceLayout = readingLayout(artwork, width, height);
  if (artwork.lineMetrics && artwork.lineMetrics.length !== artwork.bands.length) {
    throw new Error('Quran line metrics do not match the artwork');
  }
  const lineLayout = artwork.lineMetrics ? linePageLayout({ width: artwork.width, lines: artwork.lineMetrics }, width, height) : undefined;
  const { contentHeight, horizontalPadding } = sourceLayout;
  const scale = lineLayout?.scale ?? sourceLayout.scale;
  const artworkHeight = lineLayout?.contentHeight ?? sourceLayout.artworkHeight;
  const highlightRects = useMemo(
    () => (selectedAyah ? getAyahHighlightRects(page, selectedAyah, artwork, scale, lineLayout?.tops) : []),
    [page, selectedAyah, artwork, scale, lineLayout]
  );
  const metadata = navigation.pages[page-1];
  if (failed) return <View style={[size, { justifyContent: 'center', alignItems: 'center' }]}>
    <Text style={styles.reference}>تعذر عرض الصفحة</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={`Retry loading page ${page}`}
      onPress={() => { setFailed(false); setReady(false); inkOpacity.setValue(0); setAttempt(value => value+1); }} style={{ padding: 20 }}>
      <Text style={styles.reference}>إعادة المحاولة</Text>
    </Pressable>
  </View>;
  const body = <Pressable accessibilityRole="button"
    accessibilityLabel={`Mushaf page ${page}. Tap to show or hide reading controls. Long press an ayah for tafsir.`}
    onPress={onTap}
    delayLongPress={280}
    onLongPress={event => {
      if (!onSelectAyah) return;
      const hit = hitTestAyah(page, event.nativeEvent.locationX, event.nativeEvent.locationY, artwork, width, height);
      if (hit) onSelectAyah(hit);
    }}
    style={{ width, height, paddingHorizontal: horizontalPadding, paddingVertical: 12 }}>
    <View pointerEvents="none" style={styles.runningHeader}>
      <Text style={styles.reference}>الجزء {digits(metadata.juz)}{metadata.endJuz !== metadata.juz ? `–${digits(metadata.endJuz)}` : ''}</Text>
      <Text style={[styles.reference, { fontFamily: theme.surahArabic }]}>{navigation.surahs[metadata.surah-1].nameAr}
        {metadata.endSurah !== metadata.surah ? ` – ${navigation.surahs[metadata.endSurah-1].nameAr}` : ''}</Text>
    </View>
    <Animated.View pointerEvents="none" style={{ height: contentHeight, alignItems: 'center', justifyContent: 'center', opacity: inkOpacity }}>
      <View style={{ width: artwork.width*scale, height: artworkHeight }}>
      {highlightRects.map((rect, idx) => <View key={`hl-${idx}`} pointerEvents="none"
        testID={`ayah-highlight-${page}-${idx}`}
        style={{ position: 'absolute', left: rect.left, top: rect.top, width: rect.width, height: rect.height,
          backgroundColor: theme.quranAccent, opacity: 0.16, borderRadius: 6 }} />)}
      {artwork.bands.map((band, index) => <View key={band.y} testID={`reading-band-${page}-${index}`} style={{ position: 'absolute',
        top: lineLayout?.tops[index] ?? sourceBandTop(band,artwork.layoutTop,scale), width: artwork.width * scale, height: band.height * scale }}>
        {band.title && <SurahTitleFrame width={artwork.width*scale} height={band.height*scale}
          left={band.title.left*scale} right={band.title.right*scale} color={theme.quranAccent} />}
        <View style={{ overflow: 'hidden', width: artwork.width * scale, height: band.height * scale }}>
        <Image key={attempt} source={artwork.source} fadeDuration={0} accessible={false} onError={() => setFailed(true)}
          onLoad={index === 0 ? () => {
            setReady(true);
            Animated.timing(inkOpacity, { toValue: 1, duration: reduced === false ? 180 : 0,
              easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
          } : undefined}
          style={{ position: 'absolute', width: artwork.width * scale, height: artwork.height * scale,
            top: -band.y * scale, left: 0, tintColor: theme.quranInk }} />
        </View>
        {band.numbers.map(number => <AyahNumberArtwork key={`${number.x}:${number.y}`}
          number={number} artwork={artwork} scale={scale} theme={theme} />)}
      </View>)}
      </View>
    </Animated.View>
    <View pointerEvents="none" style={styles.runningFooter}><Text style={styles.reference}>{digits(page)}</Text></View>
  </Pressable>;
  return <View style={[size, { backgroundColor: theme.paper }]}>
    {zoom ? <ScrollView><ScrollView horizontal>{body}</ScrollView></ScrollView> : body}
    {!ready && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      <ActivityIndicator color={theme.green} accessibilityLabel={`Loading Quran page ${page}`} />
    </View>}
  </View>;
});

const createStyles = (theme: ReaderTheme) => StyleSheet.create({
  runningHeader: { height: 36, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: 4 },
  reference: { fontFamily: theme.arabic, fontSize: 14, lineHeight: 24, color: theme.muted, writingDirection: 'rtl' },
  runningFooter: { height: 28, alignItems: 'center', justifyContent: 'flex-end' },
});
