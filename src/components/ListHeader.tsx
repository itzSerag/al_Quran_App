import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '../theme/useTheme';
import { MAX_FONT_SIZE_MULTIPLIER, typography } from '../theme/typography';
import { OrnamentDivider } from './OrnamentDivider';
import { isArabicLocale } from '../utils/i18n';

interface ListHeaderProps {
  onAboutPress?: () => void;
}

export const ListHeader: React.FC<ListHeaderProps> = ({ onAboutPress }) => {
  const { theme } = useTheme();
  const router = useRouter();
  const isAr = isArabicLocale();

  const handleAbout = () => {
    if (onAboutPress) {
      onAboutPress();
    } else {
      router.push('./about');
    }
  };

  return (
    <View style={styles.container}>
      {/* Top action row with About (i) button */}
      <View style={styles.topBar}>
        <View style={styles.spacer} />
        <Pressable
          onPress={handleAbout}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="About the app"
          style={({ pressed }) => [
            styles.infoButton,
            {
              backgroundColor: pressed ? theme.surface : 'transparent',
              borderColor: theme.line,
            },
          ]}
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Circle cx="12" cy="12" r="10" stroke={theme.inkMuted} strokeWidth="1.8" />
            <Path d="M12 16V11" stroke={theme.inkMuted} strokeWidth="1.8" strokeLinecap="round" />
            <Circle cx="12" cy="8" r="1" fill={theme.inkMuted} />
          </Svg>
        </Pressable>
      </View>

      {/* Main App Title */}
      <Text
        maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
        style={[styles.arabicTitle, typography.surahNameBanner, { color: theme.primary }]}
      >
        القرآن الكريم
      </Text>

      {/* Subtitle */}
      <Text
        maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
        style={[styles.englishSubtitle, typography.metaCaption, { color: theme.inkMuted }]}
      >
        {isAr ? 'كتاب الله المحكم' : 'The Holy Quran'}
      </Text>

      {/* Hairline Gold Ornament Divider */}
      <OrnamentDivider style={styles.divider} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
    paddingBottom: 4,
    alignItems: 'center',
    width: '100%',
  },
  topBar: {
    flexDirection: 'row',
    width: '100%',
    paddingHorizontal: 16,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 4,
  },
  spacer: {
    flex: 1,
  },
  infoButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arabicTitle: {
    textAlign: 'center',
    includeFontPadding: true,
    fontSize: 34,
    lineHeight: 56,
  },
  englishSubtitle: {
    textAlign: 'center',
    fontSize: 14,
    marginTop: -4,
  },
  divider: {
    marginTop: 8,
    marginBottom: 4,
  },
});
