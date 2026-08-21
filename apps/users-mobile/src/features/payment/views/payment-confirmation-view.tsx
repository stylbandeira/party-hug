import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { dependencies } from '@/app-support/config/dependencies';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { AppText } from '@/components/ui/app-text';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { formatBRL } from '@/core/formatting/currency';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';
import { createHomeSummary } from '@/features/home/models/home-summary';
import { useCardsViewModel } from '@/features/home/view-models/use-cards-view-model';
import type { Checkout } from '@/features/payment/models/checkout';
import { checkoutErrorMessage } from '@/features/payment/services/checkout-api-service';
import type { PaymentResult } from '@/features/payment/services/checkout-service';

export function PaymentConfirmationView() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const router = useRouter();
  const cardsViewModel = useCardsViewModel();
  const [checkout, setCheckout] = useState<Checkout>();
  const [selectedCardId, setSelectedCardId] = useState<string>();
  const [error, setError] = useState<string | undefined>(token ? undefined : 'QR Code inválido.');
  const [loading, setLoading] = useState(Boolean(token));
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<PaymentResult>();
  const processingRef = useRef(false);

  useEffect(() => {
    if (!token) return;
    dependencies.checkoutService.getCheckout(token)
      .then(setCheckout)
      .catch((reason) => setError(checkoutErrorMessage(reason)))
      .finally(() => setLoading(false));
  }, [token]);

  const eligibleCards = useMemo(() => checkout
    ? cardsViewModel.cards.filter((card) => card.status === 'active' && card.eventId === checkout.eventId)
    : [], [cardsViewModel.cards, checkout]);

  const effectiveSelectedCardId = selectedCardId
    ?? eligibleCards.find((card) => card.id === cardsViewModel.selectedCardId)?.id
    ?? eligibleCards[0]?.id;
  const selectedCard = eligibleCards.find((card) => card.id === effectiveSelectedCardId);
  const available = selectedCard ? createHomeSummary(selectedCard).availableCredit : 0;
  const excess = checkout ? Math.max(checkout.total - available, 0) : 0;

  async function confirm() {
    if (!token || !selectedCard || processingRef.current) return;
    processingRef.current = true;
    setProcessing(true);
    setError(undefined);
    try {
      const paymentResult = await dependencies.checkoutService.authorize(token, selectedCard.id);
      await cardsViewModel.load();
      setResult(paymentResult);
    } catch (reason) {
      setError(checkoutErrorMessage(reason));
      processingRef.current = false;
    } finally {
      setProcessing(false);
    }
  }

  if (loading || cardsViewModel.isLoading) return <View style={styles.center}><LoadingIndicator /><AppText>Consultando checkout…</AppText></View>;
  if (result && checkout) return (
    <AuthenticatedScreen navigationLevel="detail" subtitle="Pagamento">
      <View style={styles.content}><AppCard accessibilityRole="summary" style={styles.section} variant="outlined">
        <AppText color="success" variant="subtitle">Pagamento aprovado</AppText>
        <AppText variant="caption">Estabelecimento</AppText><AppText variant="captionStrong">{checkout.establishment}</AppText>
        <AppText>Valor: {formatBRL(result.total)}</AppText>
        <AppText>Saldo utilizado: {formatBRL(result.balanceUsed)}</AppText>
        {result.excessAmount > 0 && <AppText>Cobrança excedente: {formatBRL(result.excessAmount)}</AppText>}
        <AppText>Saldo atualizado: {formatBRL(result.updatedBalance)}</AppText>
        <AppText variant="code">Transação {result.transactionId}</AppText>
        <AppButton label="Voltar ao início" onPress={() => router.dismissAll()} />
      </AppCard></View>
    </AuthenticatedScreen>
  );
  if (!checkout) return (
    <AuthenticatedScreen navigationLevel="detail" subtitle="Pagamento">
      <View style={styles.content}><AppCard style={styles.section}><AppText color="danger">{error}</AppText><AppButton label="Voltar ao leitor" onPress={() => router.back()} variant="secondary" /></AppCard></View>
    </AuthenticatedScreen>
  );

  return (
    <AuthenticatedScreen navigationLevel="detail" subtitle="Confirmar pagamento">
      <View style={styles.content}>
        <AppCard style={styles.section} variant="outlined">
          <AppText variant="caption">Estabelecimento</AppText><AppText variant="captionStrong">{checkout.establishment}</AppText>
          <AppText variant="caption">Evento</AppText><AppText variant="captionStrong">{checkout.eventName}</AppText>
          <View style={styles.total}><AppText variant="captionStrong">Total</AppText><AppText variant="subtitle">{formatBRL(checkout.total)}</AppText></View>
          {checkout.items.map((item, index) => <AppText key={`${item.name}-${index}`}>{item.quantity}× {item.name} · {formatBRL(item.total)}</AppText>)}
        </AppCard>

        <AppCard style={styles.section} variant="outlined">
          <AppText variant="captionStrong">Cartão para pagamento</AppText>
          {eligibleCards.length === 0 && <AppText color="danger">Nenhum cartão ativo e elegível para este evento.</AppText>}
          {eligibleCards.map((card) => <CardOption card={card} key={card.id} onPress={() => setSelectedCardId(card.id)} selected={card.id === effectiveSelectedCardId} />)}
          {selectedCard && <AppText>Saldo disponível: {formatBRL(available)}</AppText>}
          {excess > 0 && <AppText color="danger">Cobrança excedente: {formatBRL(excess)}. A regra financeira do evento será validada ao confirmar.</AppText>}
        </AppCard>
        {error && <AppText color="danger">{error}</AppText>}
        <AppButton disabled={!selectedCard} label="Confirmar pagamento" loading={processing} onPress={confirm} />
        <AppButton disabled={processing} label="Cancelar" onPress={() => router.back()} variant="ghost" />
      </View>
    </AuthenticatedScreen>
  );
}

function CardOption({ card, onPress, selected }: { card: ConsumptionCard; onPress(): void; selected: boolean }) {
  const colors = useTheme();
  return <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={onPress} style={[styles.option, { borderColor: selected ? colors.primary : colors.border }]}><AppText variant="captionStrong">{card.eventName ?? card.venueName}</AppText><AppText variant="caption">Final {card.id.slice(-4)}</AppText></Pressable>;
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', flex: 1, gap: tokens.spacing.md, justifyContent: 'center' },
  content: { gap: tokens.spacing.md, padding: tokens.spacing.md },
  option: { borderRadius: tokens.borderRadius.md, borderWidth: 2, padding: tokens.spacing.md },
  section: { gap: tokens.spacing.sm },
  total: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
});
