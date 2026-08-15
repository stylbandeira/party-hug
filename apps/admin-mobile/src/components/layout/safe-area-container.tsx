import type { PropsWithChildren } from 'react';
import { StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useTheme } from '@/core/theme/use-theme';

type SafeAreaContainerProps = PropsWithChildren<{
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
}>;

export function SafeAreaContainer({
  children,
  edges = ['top', 'right', 'bottom', 'left'],
  style,
}: SafeAreaContainerProps) {
  const colors = useTheme();

  return (
    <SafeAreaView edges={edges} style={[styles.container, { backgroundColor: colors.background }, style]}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
