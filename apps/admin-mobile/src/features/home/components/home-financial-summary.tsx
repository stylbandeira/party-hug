import { StyleSheet } from 'react-native';

import { AppCard } from '@/components/ui/app-card';
import { AppButton } from '@/components/ui/app-button';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';
import { ThemedView } from '@/components/ui/themed-view';
import { formatBRL } from '@/core/formatting/currency';
import { theme as tokens } from '@/core/theme/theme';
import type { HomeSummary } from '@/features/home/models/home-summary';

type HomeFinancialSummaryProps = {
  hasAmountToPay: boolean;
  onPressDetails(): void;
  summary: HomeSummary;
};

export function HomeFinancialSummary({
  hasAmountToPay,
  onPressDetails,
  summary,
}: HomeFinancialSummaryProps) {
  return (
    <AppCard
      accessibilityLabel="Resumo financeiro do cartão selecionado"
      padding="md"
      style={styles.summary}
      variant="outlined">
      <ThemedView type="surface" style={styles.item}>
        <AppText color="muted" variant="caption">Saldo de créditos disponível</AppText>
        <AppText variant="captionStrong">{formatBRL(summary.availableCredit)}</AppText>
      </ThemedView>
      <ThemedView type="surface" style={styles.item}>
        <AppText color="muted" variant="caption">Total consumido</AppText>
        <AppText variant="captionStrong">{formatBRL(summary.consumedAmount)}</AppText>
      </ThemedView>
      <ThemedView type="surface" style={styles.item}>
        <AppText color="muted" variant="caption">Total a pagar</AppText>
        <AppText color={hasAmountToPay ? 'danger' : 'text'} variant="captionStrong">
          {formatBRL(summary.amountToPay)}
        </AppText>
        {hasAmountToPay && <Badge label="Excedente" variant="danger" />}
      </ThemedView>
      <AppButton
        accessibilityHint="Abre os detalhes do evento relacionado ao cartão"
        label="Ver detalhes do evento"
        onPress={onPressDetails}
        style={styles.detailsButton}
        variant="secondary"
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  detailsButton: {
    width: '100%',
  },
  item: {
    flexBasis: '28%',
    flexGrow: 1,
    gap: tokens.spacing.xs,
    minWidth: 0,
  },
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.md,
    width: '100%',
  },
});
