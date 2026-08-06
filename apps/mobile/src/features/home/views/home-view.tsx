import { Image } from 'expo-image';
import { Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WebBadge } from '@/components/feedback/web-badge';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';
import { AuthForm } from '@/features/auth/views/auth-form';

export function HomeView() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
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
          <AuthForm />
          {Platform.OS === 'web' && <WebBadge />}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', flexDirection: 'row' },
  safeArea: { flex: 1, width: '100%', maxWidth: tokens.sizes.contentMaxWidth },
  content: {
    flexGrow: 1,
    paddingHorizontal: tokens.spacing.lg,
    alignItems: 'center',
    gap: tokens.spacing.md,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.md,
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
