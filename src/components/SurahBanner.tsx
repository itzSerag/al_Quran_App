import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Surah } from '../db/types';
import { useTheme } from '../theme/useTheme';
import { MAX_FONT_SIZE_MULTIPLIER, typography } from '../theme/typography';
import { toArabicDigits } from '../utils/digits';
import { isArabicLocale } from '../utils/i18n';

interface SurahBannerProps {
  surah: Surah;
  showBismillah?: boolean;
  style?: ViewStyle;
}

const BISMILLAH_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

export const SurahBanner: React.FC<SurahBannerProps> = ({
  surah,
  showBismillah = surah.id !== 1 && surah.id !== 9,
  style,
}) => {
  const { theme } = useTheme();
  const isAr = isArabicLocale();

  const revText = isAr
    ? surah.revelation_type === 'Meccan' ? 'مكية' : 'مدنية'
    : surah.revelation_type;

  const countText = isAr
    ? `${toArabicDigits(surah.ayah_count)} آيات`
    : `${surah.ayah_count} verses`;

  return (
    <View style={[styles.outerFrame, { borderColor: theme.gold, backgroundColor: theme.surface }, style]}>
      <View style={[styles.innerFrame, { borderColor: theme.gold }]}>
        {/* Arabic Name */}
        <Text
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          style={[styles.arabicName, typography.surahNameBanner, { color: theme.ink }]}
        >
          {surah.name_ar}
        </Text>

        {/* English Info / Translation Subtitle */}
        <Text
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          style={[styles.subtitle, typography.englishTitle, { color: theme.primary }]}
        >
          {surah.name_en}
        </Text>

        <Text
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          style={[styles.metaText, typography.metaCaption, { color: theme.inkMuted }]}
        >
          {surah.name_en_translation} · {revText} · {countText}
        </Text>

        {/* Bismillah (for surahs 2..114 except 9) */}
        {showBismillah && (
          <View style={styles.bismillahContainer}>
            <View style={[styles.dividerLine, { backgroundColor: theme.line }]} />
            <Text
              maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
              style={[styles.bismillahText, typography.ayahArabic, { color: theme.ink, fontSize: 26, lineHeight: 52 }]}
            >
              {BISMILLAH_TEXT}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerFrame: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 4,
    marginHorizontal: 16,
    marginVertical: 16,
  },
  innerFrame: {
    borderWidth: 1,
    borderRadius: 4,
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arabicName: {
    textAlign: 'center',
    includeFontPadding: true,
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 2,
    fontSize: 16,
  },
  metaText: {
    textAlign: 'center',
    marginTop: 4,
  },
  bismillahContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 12,
  },
  dividerLine: {
    width: '60%',
    height: 1,
    marginBottom: 8,
  },
  bismillahText: {
    textAlign: 'center',
    includeFontPadding: true,
  },
});
