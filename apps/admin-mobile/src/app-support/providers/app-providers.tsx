import { DarkTheme, ThemeProvider } from 'expo-router';
import { type PropsWithChildren } from 'react';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthSessionProvider } from '@/app-support/auth/auth-session-context';
import { QueryProvider } from '@/app-support/providers/query-provider';
import { colorTokens } from '@/core/theme/color-tokens';

const partyHugDarkNavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colorTokens.dark.background,
    border: colorTokens.dark.border,
    card: colorTokens.dark.surface,
    notification: colorTokens.dark.error,
    primary: colorTokens.dark.primary,
    text: colorTokens.dark.text,
  },
};

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <QueryProvider>
        <ThemeProvider value={partyHugDarkNavigationTheme}>
          <AuthSessionProvider>{children}</AuthSessionProvider>
        </ThemeProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}
