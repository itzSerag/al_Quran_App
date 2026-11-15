import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { useFonts } from 'expo-font';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { Amiri_700Bold } from '@expo-google-fonts/amiri';
import { Lora_400Regular, Lora_600SemiBold } from '@expo-google-fonts/lora';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../theme/useTheme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { theme, isDark } = useTheme();

  const [loaded, error] = useFonts({
    AmiriQuran_400Regular,
    Amiri_700Bold,
    Lora_400Regular,
    Lora_600SemiBold,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <SQLiteProvider
      databaseName="quran_v1.db"
      assetSource={{ assetId: require('../../assets/db/quran_v1.db') }}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.bg },
        }}
      />
    </SQLiteProvider>
  );
}
