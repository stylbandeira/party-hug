import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { type PropsWithChildren } from 'react';

import { AuthSessionProvider } from '@/app-support/auth/auth-session-context';
import { QueryProvider } from '@/app-support/providers/query-provider';
import { useColorScheme } from '@/core/theme/use-color-scheme';

export function AppProviders({ children }: PropsWithChildren) {
  const colorScheme = useColorScheme();

  return (
    <QueryProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
