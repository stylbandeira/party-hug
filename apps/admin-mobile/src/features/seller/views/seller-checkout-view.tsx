import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, BackHandler, StyleSheet, useWindowDimensions, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { dependencies } from '@/app-support/config/dependencies';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { ThemedText } from '@/components/ui/themed-text';
import { formatBRL } from '@/core/formatting/currency';
import { theme as tokens } from '@/core/theme/theme';
import type { CheckoutSession } from '@/features/seller/models/sale';
import { useSellerCartStore } from '@/features/seller/stores/use-seller-cart-store';
import { firstSearchParam, getCheckoutDisplayStatus } from '@/features/seller/view-models/checkout-presentation';

type CheckoutParams = { eventId?: string | string[]; orderId?: string | string[] };

export function SellerCheckoutView() {
  const params = useLocalSearchParams<CheckoutParams>();
  const eventId = firstSearchParam(params.eventId);
  const orderId = firstSearchParam(params.orderId);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const service = dependencies.sellerService;
  const clearCart = useSellerCartStore((state) => state.clear);
  const [session, setSession] = useState<CheckoutSession>();
  const [busy, setBusy] = useState(true);
  const [generationError, setGenerationError] = useState(false);
  const [connectionLost, setConnectionLost] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const cancel = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (service && session?.id) await service.cancelCheckoutSession(session.id);
    } catch {
      // Abandonar o checkout localmente mesmo se a rede estiver indisponível.
    } finally {
      clearCart();
      if (eventId) router.replace({ pathname: '/catalog/[eventId]', params: { eventId } } as unknown as Href);
      else router.replace('/events' as Href);
    }
  }, [busy, clearCart, eventId, router, service, session]);

  useEffect(() => () => {
    clearCart();
  }, [clearCart]);

  const generateSession = useCallback(async () => {
    if (!service || !orderId) {
      setBusy(false);
      return;
    }
    setBusy(true);
    setGenerationError(false);
    try {
      setSession(await service.createCheckoutSession(orderId));
      setConnectionLost(false);
    } catch {
      setGenerationError(true);
      Alert.alert('Checkout indisponível', 'Não foi possível gerar uma sessão para este pedido.');
    } finally {
      setBusy(false);
    }
  }, [orderId, service]);

  useEffect(() => { void Promise.resolve().then(generateSession); }, [generateSession]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!service || !session?.id || session.status !== 'pending') return;
    const timer = setInterval(() => {
      void service.getCheckoutSession(session.id).then((next) => {
        setConnectionLost(false);
        setSession((current) => ({ ...next, qr_code_payload: next.qr_code_payload ?? current?.qr_code_payload }));
      }).catch(() => setConnectionLost(true));
    }, 2_000);
    return () => clearInterval(timer);
  }, [service, session?.id, session?.status]);
  useEffect(() => { if (session?.status === 'completed') clearCart(); }, [clearCart, session?.status]);
  useEffect(() => {
    if (session?.status !== 'pending') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      cancel();
      return true;
    });
    return () => subscription.remove();
  }, [cancel, session?.status]);

  const displayStatus = session ? getCheckoutDisplayStatus(session, now, connectionLost) : undefined;
  const expired = displayStatus === 'expired';
  const secondsLeft = useMemo(() => session ? Math.max(0, Math.ceil((new Date(session.expires_at).getTime() - now) / 1_000)) : 0, [now, session]);
  const qrSize = Math.min(300, Math.max(220, width - tokens.spacing.xl * 2));

  if (!orderId) return <AuthenticatedScreen contentContainerStyle={styles.center} navigationLevel="detail" subtitle="Pagamento"><ThemedText accessibilityRole="alert" type="subtitle">Nenhum pedido foi selecionado para pagamento.</ThemedText><ThemedText themeColor="muted">Escolha um evento e monte o carrinho antes de abrir o checkout.</ThemedText><AppButton label="Selecionar evento" onPress={() => router.replace('/events' as Href)} /></AuthenticatedScreen>;
  if (!service) return <AuthenticatedScreen contentContainerStyle={styles.center} navigationLevel="detail" subtitle="Pagamento"><ThemedText>Integração com a API indisponível.</ThemedText></AuthenticatedScreen>;
  if (busy && !session) return <AuthenticatedScreen contentContainerStyle={styles.center} navigationLevel="detail" subtitle="Pagamento"><LoadingIndicator label="Gerando checkout seguro…" size="large" /></AuthenticatedScreen>;
  if (generationError && !session) return <AuthenticatedScreen contentContainerStyle={styles.center} navigationLevel="detail" subtitle="Pagamento"><ThemedText accessibilityRole="alert" themeColor="danger">Não foi possível gerar a cobrança.</ThemedText><AppButton label="Tentar novamente" onPress={() => void generateSession()} /></AuthenticatedScreen>;

  if (displayStatus === 'completed' && session) return <AuthenticatedScreen contentContainerStyle={styles.container} navigationLevel="detail" subtitle="Pagamento">
    <AppCard accessibilityRole="summary" style={styles.checkoutCard}>
      <ThemedText type="subtitle" themeColor="success">Pagamento aprovado</ThemedText>
      <ThemedText type="title">{formatBRL(Number(session.total))}</ThemedText>
      <ThemedText>Pedido {session.order_id}</ThemedText>
      {session.operation && <ThemedText type="small">Transação {session.operation.id}</ThemedText>}
    </AppCard>
    <AppButton label="Iniciar nova venda" onPress={() => eventId ? router.replace({ pathname: '/catalog/[eventId]', params: { eventId } } as unknown as Href) : router.replace('/events' as Href)} />
  </AuthenticatedScreen>;

  if (displayStatus === 'cancelled' && session) return <AuthenticatedScreen contentContainerStyle={styles.container} navigationLevel="detail" subtitle="Pagamento">
    <AppCard accessibilityRole="summary" style={styles.checkoutCard}><ThemedText type="subtitle">Cobrança cancelada</ThemedText><ThemedText themeColor="muted">Nenhum pagamento foi realizado.</ThemedText></AppCard>
    <AppButton label="Voltar ao catálogo" onPress={() => eventId ? router.replace({ pathname: '/catalog/[eventId]', params: { eventId } } as unknown as Href) : router.replace('/events' as Href)} />
  </AuthenticatedScreen>;

  return <AuthenticatedScreen contentContainerStyle={styles.container} navigationLevel="detail" subtitle="Pagamento">
    <View style={styles.header}><ThemedText type="subtitle">Checkout</ThemedText><ThemedText type="small" themeColor="muted">Pedido {orderId}</ThemedText></View>
    <AppCard style={styles.checkoutCard}>
      <ThemedText type="title" style={styles.centerText}>Leia o QR Code ou aproxime o cartão</ThemedText>
      {session?.qr_code_payload && !expired && <View accessibilityLabel="QR Code para pagamento" accessibilityRole="image" style={styles.qrCode}>
        <QRCode backgroundColor="#ffffff" color="#000000" ecl="M" quietZone={tokens.spacing.sm} size={qrSize} value={session.qr_code_payload} />
      </View>}
      {expired ? <View style={styles.status}><ThemedText accessibilityRole="alert" type="subtitle" themeColor="danger">Sessão expirada</ThemedText><ThemedText themeColor="muted">Gere uma nova sessão para o mesmo pedido.</ThemedText></View> : displayStatus === 'refused' ? <View style={styles.status}><ThemedText accessibilityRole="alert" type="subtitle" themeColor="danger">Pagamento recusado</ThemedText><ThemedText>{session?.failure_reason}</ThemedText><ThemedText type="small" themeColor="muted">O cliente pode corrigir o motivo e tentar novamente com este checkout.</ThemedText></View> : <View style={styles.status}><LoadingIndicator label="Aguardando pagamento…" /><ThemedText type="small" themeColor="muted">Expira em {secondsLeft}s</ThemedText></View>}
      {displayStatus === 'reconnecting' && <ThemedText accessibilityRole="alert" themeColor="warning">Conexão perdida. Recuperando o estado real da cobrança…</ThemedText>}
      <View style={styles.total}><ThemedText themeColor="muted">Total do pedido</ThemedText><ThemedText type="title">{formatBRL(Number(session?.total ?? 0))}</ThemedText></View>
    </AppCard>
    {expired && <AppButton label="Gerar nova sessão" loading={busy} onPress={() => void generateSession()} />}
    <AppButton label="Cancelar checkout" variant="danger" disabled={busy} loading={busy} onPress={() => void cancel()} />
    <ThemedText type="small" themeColor="muted" style={styles.centerText}>A aproximação por NFC estará disponível futuramente.</ThemedText>
  </AuthenticatedScreen>;
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', padding: tokens.spacing.lg },
  centerText: { textAlign: 'center' },
  checkoutCard: { alignItems: 'center', gap: tokens.spacing.lg },
  container: { flexGrow: 1, gap: tokens.spacing.lg, padding: tokens.spacing.lg, paddingBottom: tokens.spacing.xxl },
  header: { gap: tokens.spacing.xs },
  qrCode: { backgroundColor: '#ffffff', borderRadius: tokens.borderRadius.md, padding: tokens.spacing.sm },
  status: { alignItems: 'center', gap: tokens.spacing.sm },
  total: { alignItems: 'center', gap: tokens.spacing.xs },
});
