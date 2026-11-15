import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { JuzListItem } from '../db/types';
import { useTheme } from '../theme/useTheme';
import { MAX_FONT_SIZE_MULTIPLIER, typography } from '../theme/typography';
import { StarBadge } from './StarBadge';
import { JUZ_ORDINALS_AR } from '../constants/juz-ordinals-ar';
import { toArabicDigits } from '../utils/digits';
import { isArabicLocale } from '../utils/i18n';

interface JuzRowProps {
  juz: JuzListItem;
  onPress: () => void;
}

export const JuzRow: React.FC<JuzRowProps> = ({ juz, onPress }) => {
  const { theme } = useTheme();
  const isAr = isArabicLocale();

  const ordinalAr = JUZ_ORDINALS_AR[juz.id - 1] || `${toArabicDigits(juz.id)}`;
  const firstWords = juz.first_text_ar
    ? juz.first_text_ar.split(/\s+/).slice(0, 4).join(' ')
    : '';

  const titleText = isAr ? `الجزء ${ordinalAr}` : `Juz ${juz.id}`;
  const subtitleText = isAr
    ? `يبدأ من ${juz.start_name_ar} ${toArabicDigits(juz.start_ayah)}`
    : `Starts at ${juz.start_name_en} ${juz.start_ayah}`;

  const accessibilityLabel = `Juz ${juz.id}, ${titleText}, ${subtitleText}`;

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
      {/* Left: StarBadge with Juz Number */}
      <View style={styles.badgeContainer}>
        <StarBadge number={juz.id} size={42} useArabicDigits={true} />
      </View>

      {/* Center: Title & Start Ayah */}
      <View style={styles.centerContainer}>
        <Text
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          numberOfLines={1}
          style={[styles.title, typography.englishTitle, { color: theme.ink }]}
        >
          {titleText}
        </Text>
        <Text
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          numberOfLines={1}
          style={[styles.caption, typography.metaCaption, { color: theme.inkMuted }]}
        >
          {subtitleText}
        </Text>
      </View>

      {/* Right: Arabic Label & Opening Snippet */}
      <View style={styles.rightContainer}>
        <Text
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          style={[styles.arabicOrdinal, typography.arabicLabel, { color: theme.primary }]}
        >
          الجزء {ordinalAr}
        </Text>
        {firstWords.length > 0 && (
          <Text
            maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
            numberOfLines={1}
            style={[styles.firstWordsSnippet, typography.ayahArabic, { color: theme.inkMuted }]}
          >
            {firstWords} ...
          </Text>
        )}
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
    alignItems: 'flex-end',
    justifyContent: 'center',
    maxWidth: '45%',
  },
  arabicOrdinal: {
    includeFontPadding: true,
    fontSize: 16,
    lineHeight: 24,
  },
  firstWordsSnippet: {
    fontSize: 14,
    lineHeight: 22,
    includeFontPadding: true,
  },
});
