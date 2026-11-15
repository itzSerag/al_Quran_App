import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Surah } from '../db/types';
import { useTheme } from '../theme/useTheme';
import { MAX_FONT_SIZE_MULTIPLIER, typography } from '../theme/typography';
import { StarBadge } from './StarBadge';
import { toArabicDigits } from '../utils/digits';
import { isArabicLocale } from '../utils/i18n';

interface SurahRowProps {
  surah: Surah;
  onPress: () => void;
}

export const SurahRow: React.FC<SurahRowProps> = ({ surah, onPress }) => {
  const { theme } = useTheme();
  const isAr = isArabicLocale();

  const revText = isAr
    ? surah.revelation_type === 'Meccan' ? 'مكية' : 'مدنية'
    : surah.revelation_type;

  const countText = isAr
    ? `${toArabicDigits(surah.ayah_count)} آيات`
    : `${surah.ayah_count} verses`;

  const accessibilityLabel = `Surah ${surah.id}, ${surah.name_en}, ${surah.name_ar}, ${revText}, ${countText}`;

  return (
    <Pressable
      onPress={onPress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.surface : theme.bg,
          borderBottomColor: theme.line,
        },
      ]}
    >
      {/* Left: StarBadge with Surah Number */}
      <View style={styles.badgeContainer}>
        <StarBadge number={surah.id} size={42} useArabicDigits={true} />
      </View>

      {/* Center: English Name & Metadata */}
      <View style={styles.centerContainer}>
        <Text
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          numberOfLines={1}
          style={[styles.title, typography.englishTitle, { color: theme.ink }]}
        >
          {surah.name_en}
        </Text>
        <Text
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          numberOfLines={1}
          style={[styles.caption, typography.metaCaption, { color: theme.inkMuted }]}
        >
          {surah.name_en_translation} · {revText} · {countText}
        </Text>
      </View>

      {/* Right: Arabic Name */}
      <View style={styles.rightContainer}>
        <Text
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          style={[styles.arabicName, typography.surahNameList, { color: theme.primary }]}
        >
          {surah.name_ar}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  badgeContainer: {
    marginRight: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    marginRight: 12,
  },
  title: {
    marginBottom: 3,
  },
  caption: {
    fontSize: 13,
  },
  rightContainer: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  arabicName: {
    includeFontPadding: true,
  },
});
