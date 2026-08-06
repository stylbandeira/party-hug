import { StyleSheet, type ViewProps } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';

type EmptyStateProps = ViewProps & {
  description?: string;
  title: string;
};

export function EmptyState({ description, style, title, ...props }: EmptyStateProps) {
  return (
    <ThemedView
      accessibilityLabel={title}
      accessibilityRole="summary"
      style={[styles.container, style]}
      {...props}>
      <ThemedText type="smallBold">{title}</ThemedText>
      {description && (
        <ThemedText type="small" themeColor="muted" style={styles.text}>
          {description}
        </ThemedText>
      )}
    </ThemedView>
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
