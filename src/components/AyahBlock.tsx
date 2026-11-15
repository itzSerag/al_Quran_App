import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ayah } from '../db/types';
import { useTheme } from '../theme/useTheme';
import { MAX_FONT_SIZE_MULTIPLIER, typography } from '../theme/typography';
import { StarBadge } from './StarBadge';

interface AyahBlockProps {
  ayah: Ayah;
}

export const AyahBlock: React.FC<AyahBlockProps> = React.memo(({ ayah }) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          borderBottomColor: theme.line,
          backgroundColor: theme.bg,
        },
      ]}
    >
      {/* Top Header Row with Ayah Number Badge */}
      <View style={styles.topRow}>
        <StarBadge number={ayah.number} size={28} useArabicDigits={true} />
      </View>

      {/* Pure Arabic Quran Text */}
      <Text
        maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
        style={[
          styles.arabicText,
          typography.ayahArabic,
          {
            color: theme.ink,
          },
        ]}
      >
        {ayah.text_ar}
      </Text>
    </View>
  );
});

AyahBlock.displayName = 'AyahBlock';

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: 8,
  },
  arabicText: {
    includeFontPadding: true,
  },
});
