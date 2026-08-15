import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { SafeAreaContainer } from '@/components/layout/safe-area-container';
import { theme as tokens } from '@/core/theme/theme';

type ScreenContainerProps = PropsWithChildren<{
  contentStyle?: StyleProp<ViewStyle>;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
}>;

export function ScreenContainer({
  children,
  contentStyle,
  padded = true,
  style,
}: ScreenContainerProps) {
  return (
    <SafeAreaContainer style={style}>
      <View style={[styles.content, padded && styles.padded, contentStyle]}>{children}</View>
    </SafeAreaContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    flex: 1,
    maxWidth: tokens.sizes.contentMaxWidth,
    width: '100%',
  },
  padded: {
    paddingHorizontal: tokens.spacing.lg,
  },
});
