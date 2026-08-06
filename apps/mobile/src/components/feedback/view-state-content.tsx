import type { PropsWithChildren } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { EmptyState } from '@/components/feedback/empty-state';
import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import type { ViewState } from '@/core/presentation/view-state';
import { Spacing } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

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
  const theme = useTheme();

  if (state === 'loading') {
    return (
      <ThemedView accessibilityLabel="Carregando" accessibilityRole="progressbar" style={styles.state}>
        <ActivityIndicator color={theme.primary} size="large" />
        <ThemedText type="small" themeColor="textSecondary">
          Carregando…
        </ThemedText>
      </ThemedView>
    );
  }

  if (state === 'error') {
    return (
      <ThemedView accessibilityRole="alert" style={styles.state}>
        <ThemedText type="smallBold" style={styles.errorTitle}>
          Algo deu errado
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.centerText}>
          {error ?? 'Não foi possível carregar o conteúdo.'}
        </ThemedText>
        {onRetry && <Button label="Tentar novamente" onPress={onRetry} style={styles.retry} />}
      </ThemedView>
    );
  }

  if (state === 'empty') {
    return <EmptyState description={emptyDescription} title={emptyTitle} />;
  }

  return children;
}

const styles = StyleSheet.create({
  centerText: {
    textAlign: 'center',
  },
  errorTitle: {
    color: '#DC2626',
  },
  retry: {
    alignSelf: 'stretch',
    marginTop: Spacing.two,
  },
  state: {
    alignItems: 'center',
    gap: Spacing.two,
    justifyContent: 'center',
    minHeight: 240,
    padding: Spacing.four,
  },
});
