import { StyleSheet, View, type ViewProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { theme as tokens, type ThemeColor } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type BadgeVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

type BadgeProps = ViewProps & {
  label: string;
  variant?: BadgeVariant;
};

const badgeColors: Record<BadgeVariant, { background: ThemeColor; foreground: ThemeColor }> = {
  danger: { background: 'danger', foreground: 'onDanger' },
  neutral: { background: 'surfaceSelected', foreground: 'text' },
  primary: { background: 'primary', foreground: 'onPrimary' },
  success: { background: 'success', foreground: 'onSuccess' },
  warning: { background: 'warning', foreground: 'onWarning' },
};

export function Badge({ label, style, variant = 'neutral', ...props }: BadgeProps) {
  const colors = useTheme();
  const palette = badgeColors[variant];

  return (
    <View
      style={[styles.badge, { backgroundColor: colors[palette.background] }, style]}
      {...props}>
      <AppText color={palette.foreground} variant="captionStrong">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: tokens.borderRadius.pill,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
  },
});
