import {
  Lexend_400Regular,
  Lexend_500Medium,
  Lexend_600SemiBold,
  useFonts,
} from '@expo-google-fonts/lexend';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Colors, Fonts } from '@/constants/theme';
import { migrateDb } from '@/db/schema';
import { ConsentProvider, useConsent } from '@/lib/consent';

SplashScreen.preventAutoHideAsync();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.background,
    card: Colors.background,
    text: Colors.text,
    primary: Colors.primary,
    border: Colors.border,
  },
};

function RootNavigator() {
  const { loaded, accepted } = useConsent();

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerShadowVisible: false,
        headerTintColor: Colors.text,
        headerTitleStyle: { fontFamily: Fonts.medium },
        contentStyle: { backgroundColor: Colors.background },
      }}>
      <Stack.Screen name="legal" options={{ title: 'Privacy Policy & Terms' }} />
      <Stack.Protected guard={!accepted}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={accepted}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="log/headache" options={{ presentation: 'modal', title: 'Headache' }} />
        <Stack.Screen name="log/pressure" options={{ presentation: 'modal', title: 'Blood pressure' }} />
        <Stack.Screen name="log/note" options={{ presentation: 'modal', title: 'New note' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold });
  if (!fontsLoaded) return null;

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style="dark" />
      <SQLiteProvider databaseName="headapp.db" onInit={migrateDb}>
        <ConsentProvider>
          <RootNavigator />
        </ConsentProvider>
      </SQLiteProvider>
    </ThemeProvider>
  );
}
