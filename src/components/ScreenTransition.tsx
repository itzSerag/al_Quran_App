import React, { useCallback, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useReducedMotion } from '../utils/useReducedMotion';

// Native screens use the stack's native transition. Web gets its own entrance.
export function ScreenTransition({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const opacity = useRef(new Animated.Value(1)).current;
  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'web' || reduced !== false) return;
    opacity.setValue(0);
    const animation = Animated.timing(opacity, { toValue: 1, duration: 240,
      easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [opacity, reduced]));
  return <Animated.View style={{ flex: 1, opacity }}>{children}</Animated.View>;
}
