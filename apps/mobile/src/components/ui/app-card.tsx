import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type AppCardProps = PropsWithChildren<
  ViewProps & {
    padding?: keyof Pick<typeof tokens.spacing, 'sm' | 'md' | 'lg'> | 'none';
    variant?: 'filled' | 'outlined' | 'elevated';
  }
>;

export function AppCard({ children, padding = 'lg', style, variant = 'filled', ...props }: AppCardProps) {
  const colors = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface },
        padding !== 'none' && { padding: tokens.spacing[padding] },
        variant === 'outlined' && { borderColor: colors.inputBorder, borderWidth: tokens.sizes.borderWidth },
        variant === 'elevated' && tokens.shadows.card,
        style,
      ]}
      {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: tokens.borderRadius.lg,
  },
});
