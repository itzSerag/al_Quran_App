import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import tafsirEdition from '../constants/tafsir-edition.json';
import { ReaderTheme, useReaderTheme } from '../theme/reader';
import { toArabicDigits as digits } from '../utils/digits';
import type { AyahRef } from '../utils/ayah-hit-test';
import { getAyahTafsir, stepAyah } from '../utils/tafsir';
import { useReducedMotion } from '../utils/useReducedMotion';

interface TafsirSheetProps {
  ayah: AyahRef | null;
  viewportHeight: number;
  onClose: () => void;
  onSelectAyah: (ayah: AyahRef) => void;
}

export function TafsirSheet({ ayah, viewportHeight, onClose, onSelectAyah }: TafsirSheetProps) {
  const { theme } = useReaderTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const reduced = useReducedMotion();
  const translateY = useRef(new Animated.Value(400)).current;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const entry = useMemo(() => (ayah ? getAyahTafsir(ayah.surah, ayah.ayah) : null), [ayah]);
  const prevAyah = useMemo(() => (ayah ? stepAyah(ayah.surah, ayah.ayah, -1) : null), [ayah]);
  const nextAyah = useMemo(() => (ayah ? stepAyah(ayah.surah, ayah.ayah, 1) : null), [ayah]);

  const sheetHeight = useMemo(() => {
    if (viewportHeight <= 0) return 360;
    return Math.min(Math.round(viewportHeight * 0.56), Math.max(300, Math.round(viewportHeight * 0.45)));
  }, [viewportHeight]);

  useEffect(() => {
    const anim = Animated.timing(translateY, {
      toValue: entry ? 0 : sheetHeight + 24,
      duration: reduced === false ? 200 : 0,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [entry, sheetHeight, reduced, translateY]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [ayah?.surah, ayah?.ayah]);

  if (!entry) return null;

  return (
    <Modal testID="tafsir-modal" transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
    <SafeAreaView style={{ flex: 1 }}>
    <View style={{ flex: 1 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss tafsir" onPress={onClose}
        style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }, { backgroundColor: '#00000033' }]} />
    <Animated.View
      testID="tafsir-sheet"
      accessibilityViewIsModal
      style={[
        styles.container,
        { height: sheetHeight, transform: [{ translateY }] },
      ]}
    >
      <View style={styles.handle} />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close tafsir"
          onPress={onClose}
          style={styles.closeButton}
        >
          <Text style={styles.closeText}>إغلاق</Text>
        </Pressable>

        <View style={styles.titleBlock}>
          <Text style={styles.title} numberOfLines={1}>
            سورة {entry.surahNameAr} · الآية {digits(entry.ayah)}
          </Text>
          <Text style={styles.subtitle}>التفسير الميسر — مجمع الملك فهد</Text>
          <Text style={styles.source}>{tafsirEdition.provider} · v{tafsirEdition.version}</Text>
        </View>

        <View style={styles.stepGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next ayah tafsir"
            disabled={!nextAyah}
            onPress={() => nextAyah && onSelectAyah(nextAyah)}
            style={[styles.stepButton, !nextAyah && styles.disabled]}
          >
            <Text style={styles.stepText}>‹</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous ayah tafsir"
            disabled={!prevAyah}
            onPress={() => prevAyah && onSelectAyah(prevAyah)}
            style={[styles.stepButton, !prevAyah && styles.disabled]}
          >
            <Text style={styles.stepText}>›</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator
      >
        <View style={styles.ayahBox}>
          <Text style={styles.ayahText}>{entry.textAr}</Text>
        </View>
        <Text style={styles.tafsirText}>{entry.tafsirAr}</Text>
      </ScrollView>
    </Animated.View>
    </View>
    </SafeAreaView>
    </Modal>
  );
}

const createStyles = (theme: ReaderTheme) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderColor: theme.border,
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      paddingTop: 6,
      shadowColor: '#000',
      shadowOpacity: 0.14,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: -3 },
      elevation: 10,
    },
    handle: {
      alignSelf: 'center',
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.border,
      marginBottom: 4,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 10,
      paddingBottom: 6,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: theme.border,
    },
    closeButton: {
      minWidth: 56,
      minHeight: 48,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 6,
    },
    closeText: {
      fontFamily: theme.surahArabic,
      fontSize: 15,
      color: theme.green,
      writingDirection: 'rtl',
    },
    titleBlock: {
      flex: 1,
      alignItems: 'center',
      paddingHorizontal: 6,
    },
    title: {
      fontFamily: theme.surahArabic,
      fontSize: 18,
      lineHeight: 28,
      color: theme.ink,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    subtitle: {
      fontFamily: theme.surahArabic,
      fontSize: 14,
      lineHeight: 22,
      color: theme.green,
      writingDirection: 'rtl',
    },
    source: { fontSize: 12, lineHeight: 18, color: theme.muted, writingDirection: 'ltr', textAlign: 'center' },
    stepGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    stepButton: {
      minWidth: 44,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepText: {
      fontSize: 22,
      color: theme.green,
      fontWeight: '600',
    },
    disabled: {
      opacity: 0.28,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 10,
    },
    ayahBox: {
      backgroundColor: theme.selected,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    ayahText: {
      fontFamily: theme.arabic,
      fontSize: 22,
      lineHeight: 38,
      color: theme.ink,
      textAlign: 'right',
      writingDirection: 'rtl',
    },
    tafsirText: {
      fontFamily: theme.surahArabic,
      fontSize: 19,
      lineHeight: 34,
      color: theme.ink,
      textAlign: 'right',
      writingDirection: 'rtl',
    },
  });
