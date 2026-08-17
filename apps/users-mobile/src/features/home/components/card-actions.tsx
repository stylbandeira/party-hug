import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';

export function CardActions({ card, onPay }: { card: ConsumptionCard; onPay(): void }) {
  const eligible = card.status === 'active';

  return (
    <AppCard accessibilityLabel={`Ações do cartão ${card.eventName ?? card.venueName}`} style={styles.card} variant="outlined">
      <AppText variant="captionStrong">Ações do cartão selecionado</AppText>
      {!eligible && <AppText color="danger">Este cartão está {card.status === 'blocked' ? 'bloqueado' : 'inativo'} e não pode ser usado para pagamento.</AppText>}
      <View style={styles.actions}>
        <AppButton disabled={!eligible} label="Ler QR Code para pagar" onPress={onPay} />
        <AppButton disabled label="Adicionar à Carteira do Google · Em breve" variant="secondary" />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  actions: { gap: tokens.spacing.sm },
  card: { gap: tokens.spacing.md },
});
