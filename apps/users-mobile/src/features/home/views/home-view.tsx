import { Image } from 'expo-image';
import { Platform, StyleSheet } from 'react-native';

import { WebBadge } from '@/components/feedback/web-badge';
import { ScrollableScreen } from '@/components/layout/scrollable-screen';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';
import type { AuthSession } from '@/features/auth/models/auth';
import { AuthForm } from '@/features/auth/views/auth-form';

type HomeViewProps = {
  onAuthenticated?: (session: AuthSession) => void;
};

export function HomeView({ onAuthenticated }: HomeViewProps) {
  return (
    <ScrollableScreen contentContainerStyle={styles.content} padded={false}>
      <ThemedView style={styles.heroSection}>
        <Image
          source={require('@/assets/logos/party-hug-icon-transparent.png')}
          style={styles.iconLogo}
          contentFit="contain"
        />
        <Image
          source={require('@/assets/logos/party-hug-text.png')}
          style={styles.wordmarkLogo}
          contentFit="cover"
          contentPosition="center"
        />
      </ThemedView>
      <AuthForm onAuthenticated={onAuthenticated} />
      {Platform.OS === 'web' && <WebBadge />}
    </ScrollableScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    flexGrow: 1,
    gap: tokens.spacing.md,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.lg,
    paddingHorizontal: tokens.spacing.md,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: tokens.spacing.md,
    gap: tokens.spacing.xs,
  },
  iconLogo: { width: tokens.sizes.logo.partyIcon, height: tokens.sizes.logo.partyIcon },
  wordmarkLogo: {
    width: tokens.sizes.logo.partyWordmarkWidth,
    height: tokens.sizes.logo.partyWordmarkHeight,
  },
});
