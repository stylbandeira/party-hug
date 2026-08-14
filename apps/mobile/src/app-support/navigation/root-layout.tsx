import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { useAuthSession } from '@/app-support/auth/auth-session-context';
import { AppProviders } from '@/app-support/providers/app-providers';
import { AnimatedSplashOverlay } from '@/components/feedback/animated-icon';
import { ScreenContainer } from '@/components/layout/screen-container';
import { SystemChrome } from '@/components/layout/system-chrome';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { colorTokens } from '@/core/theme/color-tokens';

void SplashScreen.preventAutoHideAsync();

export function RootLayout() {
  return (
    <AppProviders>
      <SystemChrome />
      <AnimatedSplashOverlay />
      <RootNavigator />
    </AppProviders>
  );
}

function RootNavigator() {
  const { isLoading, session } = useAuthSession();

  if (isLoading) {
    return (
      <ScreenContainer contentStyle={{ justifyContent: 'center' }}>
        <LoadingIndicator label="Restaurando sessão…" size="large" />
      </ScreenContainer>
    );
  }

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colorTokens.dark.background },
        headerShown: false,
      }}>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={session !== undefined && session.user.profile === 'client'}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={session?.user.profile === 'seller'}>
        <Stack.Screen name="(seller)" />
      </Stack.Protected>
    </Stack>
  );
}
