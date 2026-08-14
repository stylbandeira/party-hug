import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type AppIconButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  icon: ReactNode;
  loading?: boolean;
  size?: keyof typeof tokens.sizes.iconButtonContainer;
  variant?: 'plain' | 'filled';
};

export function AppIconButton({
  disabled,
  icon,
  loading = false,
  size = 'md',
  variant = 'plain',
  ...props
}: AppIconButtonProps) {
  const colors = useTheme();
  const isDisabled = disabled || loading;
  const dimension = tokens.sizes.iconButtonContainer[size];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: isDisabled }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isDisabled
            ? variant === 'filled'
              ? colors.buttonSecondaryDisabled
              : tokens.colors.static.transparent
            : pressed
              ? colors.buttonSecondaryPressed
              : variant === 'filled'
                ? colors.buttonSecondary
                : tokens.colors.static.transparent,
          borderColor: variant === 'filled' ? colors.border : tokens.colors.static.transparent,
          height: dimension,
          opacity: isDisabled ? tokens.opacity.disabled : 1,
          width: dimension,
        },
      ]}
      {...props}>
      {loading ? <LoadingIndicator /> : icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: tokens.borderRadius.pill,
    borderWidth: tokens.sizes.borderWidth,
    justifyContent: 'center',
  },
});
