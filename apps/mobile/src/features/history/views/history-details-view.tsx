import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import type { HistoryDetailsParams } from '@/app-support/navigation/routes';
import { ViewStateContent } from '@/components/feedback/view-state-content';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { AppCard } from '@/components/ui/app-card';
import { AppIconButton } from '@/components/ui/app-icon-button';
import { AppText } from '@/components/ui/app-text';
import { Divider } from '@/components/ui/divider';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import { formatBRL } from '@/core/formatting/currency';
import { ConsumptionEventStatusBadge } from '@/features/history/components/consumption-event-status-badge';
import { useHistoryDetailsViewModel } from '@/features/history/view-models/use-history-details-view-model';

export function HistoryDetailsView() {
  const { eventId } = useLocalSearchParams<HistoryDetailsParams>();
  const router = useRouter();
  const colors = useTheme();
  const viewModel = useHistoryDetailsViewModel(eventId);
  const { event, paymentSummary } = viewModel;

  return (
    <AuthenticatedScreen
      contentContainerStyle={styles.screen}
      headerAction={
        <AppIconButton
          accessibilityLabel="Voltar"
          icon={
            <SymbolView
              name={{ android: 'arrow_back', ios: 'chevron.left', web: 'arrow_back' }}
              size={tokens.sizes.iconButton}
              tintColor={colors.text}
            />
          }
          onPress={() => router.back()}
        />
      }
      subtitle="Detalhes da movimentação">
      <View style={styles.content}>
        <SectionHeader description="Informações completas do consumo." title="Detalhes" />
        <ViewStateContent
          emptyTitle="Evento não encontrado"
          error={viewModel.error}
          onRetry={viewModel.load}
          state={viewModel.state}>
          {event && paymentSummary && (
            <AppCard style={styles.card} variant="outlined">
              <View style={styles.heading}>
                <View style={styles.headingCopy}>
                  <AppText variant="subtitle">{event.eventName}</AppText>
                  <AppText color="muted">{event.venueName}</AppText>
                </View>
                <ConsumptionEventStatusBadge status={event.status} />
              </View>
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
                  {paymentSummary.label}
                </AppText>
                <AppText variant="captionStrong">{formatBRL(paymentSummary.amount)}</AppText>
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
  heading: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    justifyContent: 'space-between',
  },
  headingCopy: {
    flex: 1,
    minWidth: 0,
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
