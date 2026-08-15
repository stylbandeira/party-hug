import type { PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
} from 'react-native';

import { SafeAreaContainer } from '@/components/layout/safe-area-container';
import { theme as tokens } from '@/core/theme/theme';

type ScrollableScreenProps = PropsWithChildren<
  Omit<ScrollViewProps, 'contentContainerStyle'> & {
    contentContainerStyle?: ScrollViewProps['contentContainerStyle'];
    padded?: boolean;
  }
>;

export function ScrollableScreen({
  children,
  contentContainerStyle,
  keyboardShouldPersistTaps = 'handled',
  padded = true,
  ...props
}: ScrollableScreenProps) {
  return (
    <SafeAreaContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}>
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
          showsVerticalScrollIndicator={false}
          {...props}>
          <View style={[styles.content, padded && styles.padded, contentContainerStyle]}>
            {children}
          </View>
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
  padded: {
    paddingHorizontal: tokens.spacing.lg,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
