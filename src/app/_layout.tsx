import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Amiri_400Regular } from '@expo-google-fonts/amiri';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { useReaderTheme } from '../theme/reader';
import { ReadingPreferencesProvider } from '../state/ReadingPreferences';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Amiri_400Regular,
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
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: ui.background },
        }}
      />
    </>
  );
}
