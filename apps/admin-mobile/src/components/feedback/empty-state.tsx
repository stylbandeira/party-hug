import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';

type EmptyStateProps = ViewProps & {
  actionLabel?: string;
  description?: string;
  icon?: ReactNode;
  onAction?: () => void;
  title: string;
};

export function EmptyState({
  actionLabel = 'Atualizar',
  description,
  icon,
  onAction,
  style,
  title,
  ...props
}: EmptyStateProps) {
  return (
    <View
      accessibilityLabel={title}
      accessibilityRole="summary"
      style={[styles.container, style]}
      {...props}>
      {icon}
      <AppText variant="captionStrong">{title}</AppText>
      {description && (
        <AppText color="muted" variant="caption" style={styles.text}>
          {description}
        </AppText>
      )}
      {onAction && <AppButton label={actionLabel} onPress={onAction} variant="secondary" />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: tokens.spacing.xs,
    justifyContent: 'center',
    padding: tokens.spacing.lg,
  },
  text: {
    textAlign: 'center',
  },
});
