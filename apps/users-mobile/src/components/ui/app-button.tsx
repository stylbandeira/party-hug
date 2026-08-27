import type { ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

export type AppButtonVariant = 'danger' | 'ghost' | 'primary' | 'secondary';

type AppButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  label: string;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  variant?: AppButtonVariant;
};

export function AppButton({
  disabled,
  icon,
  trailingIcon,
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
          backgroundColor: tokens.colors.static.transparent,
          borderColor: tokens.colors.static.transparent,
        },
        style,
      ]}
      {...props}>
      <LinearGradient
        colors={variant === 'ghost' ? ['transparent', 'transparent'] : isDisabled ? ['#302A3A', '#302A3A'] : variant === 'secondary' ? ['#34205C', '#49308A'] : ['#ED2BA6', '#7832E7']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.fill}>
        {loading ? <LoadingIndicator color="text" /> : icon}
        <AppText color="text" variant="captionStrong">{label}</AppText>
        {trailingIcon}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'stretch',
    alignItems: 'center',
    borderRadius: tokens.borderRadius.md,
    borderWidth: tokens.sizes.borderWidth,
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    justifyContent: 'center',
    minHeight: tokens.sizes.controlHeight,
  },
  fill: { alignItems: 'center', borderRadius: tokens.borderRadius.md - 1, flex: 1, flexDirection: 'row', gap: tokens.spacing.sm, justifyContent: 'center', minHeight: tokens.sizes.controlHeight - 2, paddingHorizontal: tokens.spacing.md, width: '100%' },
});
