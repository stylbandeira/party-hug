import { StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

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
        <View style={styles.iconBadge}><SymbolView name={{ android: 'credit_card', ios: 'creditcard', web: 'credit_card' }} size={22} tintColor={tokens.colors.dark.secondary} /></View>
        <AppText color="muted" variant="caption">Saldo de créditos disponível</AppText>
        <AppText variant="captionStrong">{formatBRL(summary.availableCredit)}</AppText>
      </ThemedView>
      <ThemedView type="surface" style={[styles.item, styles.itemWithDivider]}>
        <View style={styles.iconBadge}><SymbolView name={{ android: 'shopping_cart', ios: 'cart', web: 'shopping_cart' }} size={22} tintColor={tokens.colors.dark.secondary} /></View>
        <AppText color="muted" variant="caption">Total consumido</AppText>
        <AppText variant="captionStrong">{formatBRL(summary.consumedAmount)}</AppText>
      </ThemedView>
      <ThemedView type="surface" style={[styles.item, styles.itemWithDivider]}>
        <View style={styles.iconBadge}><SymbolView name={{ android: 'description', ios: 'doc.text', web: 'description' }} size={22} tintColor={hasAmountToPay ? tokens.colors.dark.success : tokens.colors.dark.secondary} /></View>
        <AppText color="muted" variant="caption">Total a pagar</AppText>
        <AppText color={hasAmountToPay ? 'danger' : 'success'} variant="captionStrong">
          {formatBRL(summary.amountToPay)}
        </AppText>
        {hasAmountToPay && <Badge label="Excedente" variant="danger" />}
      </ThemedView>
      <AppButton
        accessibilityHint="Abre os detalhes do evento relacionado ao cartão"
        icon={<SymbolView name={{ android: 'visibility', ios: 'eye', web: 'visibility' }} size={20} tintColor={tokens.colors.dark.secondary} />}
        label="Ver detalhes do evento"
        onPress={onPressDetails}
        style={styles.detailsButton}
        trailingIcon={<SymbolView name={{ android: 'chevron_right', ios: 'chevron.right', web: 'chevron_right' }} size={20} tintColor={tokens.colors.dark.secondary} />}
        variant="secondary"
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  detailsButton: {
    borderColor: tokens.colors.static.borderAccent,
    borderRadius: tokens.borderRadius.md,
    borderWidth: 1,
    opacity: 0.8,
    width: '100%',
  },
  item: {
    flexBasis: '28%',
    flexGrow: 1,
    gap: tokens.spacing.xs,
    minWidth: 0,
  },
  itemWithDivider: { borderLeftColor: tokens.colors.static.borderAccent, borderLeftWidth: 1, paddingLeft: tokens.spacing.md },
  iconBadge: { alignItems: 'center', backgroundColor: 'rgba(164,119,255,0.22)', borderColor: 'rgba(164,119,255,0.38)', borderRadius: tokens.borderRadius.sm, borderWidth: 1, height: 34, justifyContent: 'center', width: 34 },
  summary: {
    backgroundColor: tokens.colors.static.surfaceElevated,
    borderColor: tokens.colors.static.borderAccent,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.md,
    width: '100%',
  },
});
