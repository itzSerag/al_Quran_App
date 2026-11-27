import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Amiri_400Regular } from '@expo-google-fonts/amiri';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { useReaderTheme } from '../theme/reader';
import { ReadingPreferencesProvider } from '../state/ReadingPreferences';
import { LaunchOverlay } from '../components/LaunchOverlay';
import { useReducedMotion } from '../utils/useReducedMotion';

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 300, fade: true });

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Amiri_400Regular,
    NotoNaskhArabic: require('../../assets/fonts/NotoNaskhArabic-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  if (error) {
    return <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <Text>Unable to load the bundled fonts. Please restart the app.</Text>
    </View>;
  }

  return <ReadingPreferencesProvider><ThemedNavigator /></ReadingPreferencesProvider>;
}

function ThemedNavigator() {
  const { theme: ui, isDark } = useReaderTheme();
  const reduced = useReducedMotion();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: reduced === false ? 'fade' : 'none',
          animationDuration: 260,
          contentStyle: { backgroundColor: ui.background },
        }}
      />
      <LaunchOverlay />
    </>
  );
}
