import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { GlowProvider, useGlow } from '@/lib/store';
import { useTheme } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GlowProvider>
      <RootStack />
    </GlowProvider>
  );
}

function RootStack() {
  const { state, ready } = useGlow();
  const scheme = useColorScheme();
  const t = useTheme();

  // Hold the splash until saved data has loaded, so returning users never see setup flash by.
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: t.accent,
      background: t.background,
      card: t.background,
      text: t.text,
      border: t.separator,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerTintColor: t.accent,
          headerTitleStyle: { color: t.text },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: t.background },
        }}>
        {/* Setup is a one-way door: once finished, it leaves the stack and back can't reopen it. */}
        <Stack.Protected guard={!state.onboarded}>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={state.onboarded}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="tip/[id]" options={{ title: '', headerBackTitle: 'Back' }} />
          <Stack.Screen name="habits" options={{ presentation: 'modal', title: 'Your habits' }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
