import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { useAuthSession } from '@/app-support/auth/auth-session-context';
import { AppProviders } from '@/app-support/providers/app-providers';
import { AnimatedSplashOverlay } from '@/components/feedback/animated-icon';

void SplashScreen.preventAutoHideAsync();

export function RootLayout() {
  return (
    <AppProviders>
      <AnimatedSplashOverlay />
      <RootNavigator />
    </AppProviders>
  );
}

function RootNavigator() {
  const { session } = useAuthSession();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={session !== undefined}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}
