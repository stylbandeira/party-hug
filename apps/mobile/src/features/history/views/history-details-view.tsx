import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { HistoryDetailsParams } from '@/app-support/navigation/routes';
import { EmptyState } from '@/components/feedback/empty-state';
import { ViewStateContent } from '@/components/feedback/view-state-content';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { AppCard } from '@/components/ui/app-card';
import { AppText } from '@/components/ui/app-text';
import { Divider } from '@/components/ui/divider';
import { theme as tokens } from '@/core/theme/theme';
import { useHistoryViewModel } from '@/features/history/view-models/use-history-view-model';

function formatAmount(amountInCents: number) {
  return new Intl.NumberFormat('pt-BR', { currency: 'BRL', style: 'currency' }).format(
    amountInCents / 100,
  );
}

export function HistoryDetailsView() {
  const { eventId } = useLocalSearchParams<HistoryDetailsParams>();
  const viewModel = useHistoryViewModel();
  const event = viewModel.events.find((item) => item.id === eventId);

  return (
    <AuthenticatedScreen contentContainerStyle={styles.screen} subtitle="Detalhes da movimentação">
      <View style={styles.content}>
        <SectionHeader description="Informações completas do consumo." title="Detalhes" />
        <ViewStateContent
          emptyTitle="Movimentação não encontrada"
          error={viewModel.error}
          onRetry={viewModel.load}
          state={viewModel.state}>
          {event ? (
            <AppCard style={styles.card} variant="outlined">
              <AppText variant="subtitle">{formatAmount(event.amountInCents)}</AppText>
              <AppText color="muted">{event.description}</AppText>
              <Divider />
              <View style={styles.row}>
                <AppText color="muted" variant="caption">
                  Data
                </AppText>
                <AppText variant="captionStrong">
                  {new Date(event.occurredAt).toLocaleString('pt-BR')}
                </AppText>
              </View>
              <View style={styles.row}>
                <AppText color="muted" variant="caption">
                  Cartão
                </AppText>
                <AppText variant="captionStrong">{event.cardId}</AppText>
              </View>
              <View style={styles.row}>
                <AppText color="muted" variant="caption">
                  Identificador
                </AppText>
                <AppText variant="captionStrong">{event.id}</AppText>
              </View>
            </AppCard>
          ) : (
            <EmptyState title="Movimentação não encontrada" />
          )}
        </ViewStateContent>
      </View>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: tokens.spacing.md,
    width: '100%',
  },
  content: {
    flex: 1,
    gap: tokens.spacing.lg,
    paddingHorizontal: tokens.spacing.md,
    paddingTop: tokens.spacing.xl,
  },
  row: {
    gap: tokens.spacing.xs,
  },
  screen: {
    flexGrow: 1,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.lg,
  },
});
