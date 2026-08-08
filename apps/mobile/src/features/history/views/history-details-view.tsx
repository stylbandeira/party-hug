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
import { formatBRL } from '@/core/formatting/currency';
import { useHistoryViewModel } from '@/features/history/view-models/use-history-view-model';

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
              <AppText variant="subtitle">{event.eventName}</AppText>
              <AppText color="muted">{event.venueName}</AppText>
              <Divider />
              <View style={styles.row}>
                <AppText color="muted" variant="caption">
                  Data
                </AppText>
                <AppText variant="captionStrong">
                  {new Date(event.date).toLocaleString('pt-BR')}
                </AppText>
              </View>
              <View style={styles.row}>
                <AppText color="muted" variant="caption">
                  Crédito
                </AppText>
                <AppText variant="captionStrong">{formatBRL(event.creditAmount)}</AppText>
              </View>
              <View style={styles.row}>
                <AppText color="muted" variant="caption">
                  Consumido
                </AppText>
                <AppText variant="captionStrong">{formatBRL(event.consumedAmount)}</AppText>
              </View>
              <View style={styles.row}>
                <AppText color="muted" variant="caption">
                  Pago
                </AppText>
                <AppText variant="captionStrong">{formatBRL(event.amountPaid)}</AppText>
              </View>
              <Divider />
              <AppText variant="captionStrong">Itens consumidos</AppText>
              {event.items.map((item) => (
                <View key={item.id} style={styles.item}>
                  <View style={styles.itemCopy}>
                    <AppText variant="captionStrong">{item.name}</AppText>
                    <AppText color="muted" variant="caption">
                      {item.quantity} × {formatBRL(item.unitPrice)} ·{' '}
                      {new Date(item.consumedAt).toLocaleString('pt-BR')}
                    </AppText>
                  </View>
                  <AppText variant="captionStrong">{formatBRL(item.totalPrice)}</AppText>
                </View>
              ))}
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
  item: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    justifyContent: 'space-between',
  },
  itemCopy: {
    flex: 1,
    minWidth: 0,
  },
  row: {
    gap: tokens.spacing.xs,
  },
  screen: {
    flexGrow: 1,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.lg,
  },
});
