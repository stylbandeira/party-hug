import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

export type AppButtonVariant = 'danger' | 'ghost' | 'primary' | 'secondary';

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
    danger: colors.buttonDanger,
    ghost: tokens.colors.static.transparent,
    primary: colors.buttonPrimary,
    secondary: colors.buttonSecondary,
  }[variant];
  const pressedBackgroundColor = {
    danger: colors.buttonDangerPressed,
    ghost: colors.buttonSecondary,
    primary: colors.buttonPrimaryPressed,
    secondary: colors.buttonSecondaryPressed,
  }[variant];
  const disabledBackgroundColor = {
    danger: colors.buttonDangerDisabled,
    ghost: tokens.colors.static.transparent,
    primary: colors.buttonPrimaryDisabled,
    secondary: colors.buttonSecondaryDisabled,
  }[variant];
  const variantForegroundColor = {
    danger: 'onDanger',
    ghost: 'primary',
    primary: 'onPrimary',
    secondary: 'onSecondary',
  } as const;
  const foregroundColor = isDisabled ? 'onDisabled' : variantForegroundColor[variant];
  const borderColor = {
    danger: tokens.colors.static.transparent,
    ghost: tokens.colors.static.transparent,
    primary: tokens.colors.static.transparent,
    secondary: colors.border,
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: isDisabled }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isDisabled
            ? disabledBackgroundColor
            : pressed
              ? pressedBackgroundColor
              : backgroundColor,
          borderColor: isDisabled ? colors.border : borderColor,
        },
        style,
      ]}
      {...props}>
      {loading ? <LoadingIndicator color={foregroundColor} /> : icon}
      <AppText color={foregroundColor} variant="captionStrong">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: tokens.borderRadius.md,
    borderWidth: tokens.sizes.borderWidth,
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    justifyContent: 'center',
    minHeight: tokens.sizes.controlHeight,
    paddingHorizontal: tokens.spacing.md,
  },
});
