import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { useTheme } from '../theme/useTheme';

interface OrnamentDividerProps {
  style?: ViewStyle;
}

function calculateSmallStar(cx: number, cy: number, R: number): string {
  const r = R * 0.765;
  return Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI / 8) * i - Math.PI / 2;
    const rad = i % 2 ? r : R;
    return `${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`;
  }).join(' ');
}

export const OrnamentDivider: React.FC<OrnamentDividerProps> = ({ style }) => {
  const { theme } = useTheme();
  const starSize = 14;
  const points = calculateSmallStar(starSize / 2, starSize / 2, starSize * 0.44);

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.line, { backgroundColor: theme.gold }]} />
      <View style={styles.starWrapper}>
        <Svg width={starSize} height={starSize}>
          <Polygon
            points={points}
            fill={theme.surface}
            stroke={theme.gold}
            strokeWidth={1}
          />
        </Svg>
      </View>
      <View style={[styles.line, { backgroundColor: theme.gold }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  line: {
    flex: 1,
    height: 1,
  },
  starWrapper: {
    paddingHorizontal: 8,
  },
});
