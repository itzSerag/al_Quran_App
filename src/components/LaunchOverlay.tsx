import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';
import { BrandMark } from './BrandMark';
import { useReaderTheme } from '../theme/reader';
import { useReducedMotion } from '../utils/useReducedMotion';

export function LaunchOverlay() {
  const { theme } = useReaderTheme();
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(1)).current;
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (reduced === null) return;
    const animation = Animated.timing(progress, { toValue: 0, delay: reduced ? 0 : 120,
      duration: reduced ? 0 : 420, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start(({ finished }) => { if (finished) setVisible(false); });
    return () => animation.stop();
  }, [reduced, progress]);
  if (!visible) return null;
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill,
    { zIndex: 100, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center', opacity: progress }]}>
    <BrandMark size={108} />
    <Text style={{ fontFamily: theme.arabic, color: theme.green, fontSize: 36, lineHeight: 60, marginTop: 22 }}>القرآن الكريم</Text>
    <Text style={{ fontFamily: theme.arabic, color: theme.muted, fontSize: 17, lineHeight: 30 }}>مصحف المدينة · رواية حفص</Text>
  </Animated.View>;
}
