import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { useTheme } from '../theme/useTheme';
import { toArabicDigits } from '../utils/digits';
import { MAX_FONT_SIZE_MULTIPLIER } from '../theme/typography';

interface StarBadgeProps {
  number: number | string;
  size?: number;
  useArabicDigits?: boolean;
  style?: ViewStyle;
}

function calculateStarPoints(cx: number, cy: number, R: number): string {
  const r = R * 0.765; // inner radius for two overlapping squares
  return Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI / 8) * i - Math.PI / 2;
    const rad = i % 2 ? r : R;
    return `${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`;
  }).join(' ');
}

export const StarBadge: React.FC<StarBadgeProps> = ({
  number,
  size = 40,
  useArabicDigits = true,
  style,
}) => {
  const { theme } = useTheme();

  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.46;
  const points = calculateStarPoints(cx, cy, R);

  const displayText = useArabicDigits ? toArabicDigits(number) : String(number);
  const fontSize = Math.max(10, Math.round(size * 0.36));

  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg width={size} height={size}>
        <Polygon
          points={points}
          fill={theme.surface}
          stroke={theme.gold}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.centerContainer}>
          <Text
            maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
            style={[
              styles.numberText,
              {
                fontSize,
                color: theme.ink,
              },
            ]}
          >
            {displayText}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    fontFamily: 'Amiri_700Bold',
    textAlign: 'center',
    includeFontPadding: true,
  },
});
