import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';

import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { ThemedView } from '@/components/ui/themed-view';
import type { ViewState } from '@/core/presentation/view-state';
import { theme as tokens } from '@/core/theme/theme';

type ViewStateContentProps = PropsWithChildren<{
  emptyDescription?: string;
  emptyTitle: string;
  error?: string;
  onRetry?: () => void;
  state: ViewState;
}>;

export function ViewStateContent({
  children,
  emptyDescription,
  emptyTitle,
  error,
  onRetry,
  state,
}: ViewStateContentProps) {
  if (state === 'loading') {
    return (
      <ThemedView style={styles.state}>
        <LoadingIndicator label="Carregando…" size="large" />
      </ThemedView>
    );
  }

  if (state === 'error') {
    return (
      <ErrorState description={error} onAction={onRetry} style={styles.state} />
    );
  }

  if (state === 'empty') {
    return <EmptyState description={emptyDescription} title={emptyTitle} />;
  }

  return children;
}

const styles = StyleSheet.create({
  state: {
    justifyContent: 'center',
    minHeight: tokens.sizes.loadingStateMinHeight,
    padding: tokens.spacing.lg,
  },
});
