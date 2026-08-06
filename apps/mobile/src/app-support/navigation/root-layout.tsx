import * as SplashScreen from 'expo-splash-screen';

import AppTabs from '@/app-support/navigation/app-tabs';
import { AppProviders } from '@/app-support/providers/app-providers';
import { AnimatedSplashOverlay } from '@/components/feedback/animated-icon';

void SplashScreen.preventAutoHideAsync();

export function RootLayout() {
  return (
    <AppProviders>
      <AnimatedSplashOverlay />
      <AppTabs />
    </AppProviders>
  );
}
