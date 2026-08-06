import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

type AppButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  icon?: ReactNode;
  label: string;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  variant?: AppButtonVariant;
};

export function AppButton({
  disabled,
  icon,
  label,
  loading = false,
  style,
  variant = 'primary',
  ...props
}: AppButtonProps) {
  const colors = useTheme();
  const isDisabled = disabled || loading;
  const backgroundColor = {
    danger: colors.danger,
    ghost: tokens.colors.static.transparent,
    primary: colors.primary,
    secondary: colors.surfaceSelected,
  }[variant];
  const foregroundColor = {
    danger: 'onDanger',
    ghost: 'primary',
    primary: 'onPrimary',
    secondary: 'text',
  } as const;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: isDisabled }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor },
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
      {...props}>
      {loading ? <LoadingIndicator color={foregroundColor[variant]} /> : icon}
      <AppText color={foregroundColor[variant]} variant="captionStrong">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: tokens.borderRadius.md,
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    justifyContent: 'center',
    minHeight: tokens.sizes.controlHeight,
    paddingHorizontal: tokens.spacing.md,
  },
  disabled: {
    opacity: tokens.opacity.disabled,
  },
  pressed: {
    opacity: tokens.opacity.pressed,
  },
});
