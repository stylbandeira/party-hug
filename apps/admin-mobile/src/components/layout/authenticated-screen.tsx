import type { PropsWithChildren } from 'react';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
} from 'react-native';

import { SafeAreaContainer } from '@/components/layout/safe-area-container';
import { AppHeader } from '@/components/navigation/app-header';
import { SideMenu } from '@/components/navigation/side-menu';
import { theme as tokens } from '@/core/theme/theme';

type AuthenticatedScreenProps = PropsWithChildren<{
  contentContainerStyle?: ScrollViewProps['contentContainerStyle'];
  navigationLevel?: 'detail' | 'main';
  subtitle?: string;
}>;

export function AuthenticatedScreen({
  children,
  contentContainerStyle,
  navigationLevel = 'main',
  subtitle,
}: AuthenticatedScreenProps) {
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  return (
    <SafeAreaContainer>
      <AppHeader
        navigationLevel={navigationLevel}
        onMenuPress={() => setIsMenuVisible(true)}
        subtitle={subtitle}
        title="Party Hug"
      />
      <SideMenu onClose={() => setIsMenuVisible(false)} visible={isMenuVisible} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}>
        <ScrollView
          automaticallyAdjustContentInsets={false}
          automaticallyAdjustKeyboardInsets
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={[styles.content, contentContainerStyle]}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    flexGrow: 1,
    maxWidth: tokens.sizes.contentMaxWidth,
    width: '100%',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
