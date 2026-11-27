import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import navigation from '../constants/navigation.json';
import { ReaderTheme, useReaderTheme } from '../theme/reader';
import type { AyahRef } from '../utils/ayah-hit-test';
import { toArabicDigits as digits } from '../utils/digits';

interface AyahActionMenuProps {
  ayah: AyahRef | null;
  onOpenTafsir: () => void;
  onClose: () => void;
}

export function AyahActionMenu({ ayah, onOpenTafsir, onClose }: AyahActionMenuProps) {
  const { theme } = useReaderTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!ayah) return null;
  const surahNameAr = navigation.surahs[ayah.surah - 1]?.nameAr ?? '';

  return (
    <View testID="ayah-action-menu" style={styles.wrapper} pointerEvents="box-none">
      <View style={styles.card}>
        <Text style={styles.header} numberOfLines={1}>
          سورة {surahNameAr} · الآية {digits(ayah.ayah)}
        </Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Show Tafsir Al-Muyassar"
            onPress={onOpenTafsir}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>التفسير الميسر</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss ayah menu"
            onPress={onClose}
            style={({ pressed }) => [styles.dismissButton, pressed && styles.pressed]}
          >
            <Text style={styles.dismissText}>إلغاء</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const createStyles = (theme: ReaderTheme) =>
  StyleSheet.create({
    wrapper: {
      position: 'absolute',
      left: 16,
      right: 16,
      bottom: 24,
      alignItems: 'center',
    },
    card: {
      width: '100%',
      maxWidth: 360,
      backgroundColor: theme.background,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
      gap: 10,
      shadowColor: '#000',
      shadowOpacity: 0.16,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 10,
    },
    header: {
      fontFamily: theme.surahArabic,
      fontSize: 16,
      lineHeight: 26,
      color: theme.ink,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    actions: {
      flexDirection: 'row-reverse',
      alignItems: 'center',
      gap: 8,
    },
    primaryButton: {
      flex: 1,
      minHeight: 44,
      borderRadius: 10,
      backgroundColor: theme.green,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    primaryText: {
      fontFamily: theme.surahArabic,
      fontSize: 16,
      lineHeight: 26,
      color: theme.onAccent,
      writingDirection: 'rtl',
    },
    dismissButton: {
      minWidth: 72,
      minHeight: 44,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    dismissText: {
      fontFamily: theme.surahArabic,
      fontSize: 15,
      lineHeight: 24,
      color: theme.muted,
      writingDirection: 'rtl',
    },
    pressed: {
      opacity: 0.78,
    },
  });
