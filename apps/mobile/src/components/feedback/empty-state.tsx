import { StyleSheet, type ViewProps } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { Spacing } from '@/core/theme/theme';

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
        <ThemedText type="small" themeColor="textSecondary" style={styles.text}>
          {description}
        </ThemedText>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.one,
    justifyContent: 'center',
    padding: Spacing.four,
  },
  text: {
    textAlign: 'center',
  },
});
