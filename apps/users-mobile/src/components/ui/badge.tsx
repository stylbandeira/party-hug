import { StyleSheet, View, type ViewProps } from 'react-native';
import type { ReactNode } from 'react';

import { AppText } from '@/components/ui/app-text';
import { theme as tokens, type ThemeColor } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type BadgeVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'active' | 'selected';

type BadgeProps = ViewProps & {
  label: string;
  icon?: ReactNode;
  variant?: BadgeVariant;
};

const badgeColors: Record<BadgeVariant, { background: ThemeColor; foreground: ThemeColor }> = {
  active: { background: 'surfaceSelected', foreground: 'success' },
  danger: { background: 'danger', foreground: 'onDanger' },
  neutral: { background: 'surfaceSelected', foreground: 'text' },
  primary: { background: 'primary', foreground: 'onPrimary' },
  success: { background: 'success', foreground: 'onSuccess' },
  selected: { background: 'surfaceSelected', foreground: 'secondary' },
  warning: { background: 'warning', foreground: 'onWarning' },
};

export function Badge({ icon, label, style, variant = 'neutral', ...props }: BadgeProps) {
  const colors = useTheme();
  const palette = badgeColors[variant];

  return (
    <View
      style={[styles.badge, { backgroundColor: 'rgba(9,8,23,0.72)', borderColor: colors[palette.foreground] }, style]}
      {...props}>
      <AppText color={palette.foreground} variant="captionStrong">
        {label}
      </AppText>
      {icon}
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
    borderWidth: 1,
    flexDirection: 'row',
    gap: tokens.spacing.xs,
    justifyContent: 'space-between',
    minWidth: 148,
  },
});
