import { Image } from 'expo-image';
import { Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthForm } from '@/components/auth-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <ThemedView style={styles.heroSection}>
            <Image
              source={require('../../assets/logos/party-hug-icon-transparent.png')}
              style={styles.iconLogo}
              contentFit="contain"
            />
            <Image
              source={require('../../assets/logos/party-hug-text.png')}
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
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: 12,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.three,
    gap: Spacing.one,
  },
  iconLogo: {
    width: 88,
    height: 88,
  },
  wordmarkLogo: {
    width: 192,
    height: 56,
  },
  code: {
    textTransform: 'uppercase',
  },
});
