import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { dependencies } from '@/app-support/config/dependencies';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { ThemedText } from '@/components/ui/themed-text';
import { formatBRL } from '@/core/formatting/currency';
import { theme as tokens } from '@/core/theme/theme';
import type { CheckoutSession } from '@/features/seller/models/sale';
import { useSellerCartStore } from '@/features/seller/stores/use-seller-cart-store';

type CheckoutParams = { orderId: string };

export function SellerCheckoutView() {
  const { orderId } = useLocalSearchParams<CheckoutParams>();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const service = dependencies.sellerService;
  const clearCart = useSellerCartStore((state) => state.clear);
  const [session, setSession] = useState<CheckoutSession>();
  const [busy, setBusy] = useState(true);
  const [now, setNow] = useState(0);

  const generateSession = useCallback(async () => {
    if (!service || !orderId) return;
    setBusy(true);
    try {
      setSession(await service.createCheckoutSession(orderId));
    } catch {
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
        setSession((current) => ({ ...next, qr_code_payload: next.qr_code_payload ?? current?.qr_code_payload }));
      }).catch(() => undefined);
    }, 2_000);
    return () => clearInterval(timer);
  }, [service, session?.id, session?.status]);
  useEffect(() => { if (session?.status === 'completed') clearCart(); }, [clearCart, session?.status]);

  const expired = session?.status === 'expired' || (session ? new Date(session.expires_at).getTime() <= now : false);
  const secondsLeft = useMemo(() => session ? Math.max(0, Math.ceil((new Date(session.expires_at).getTime() - now) / 1_000)) : 0, [now, session]);
  const qrSize = Math.min(300, Math.max(220, width - tokens.spacing.xl * 2));

  const cancel = () => Alert.alert('Cancelar checkout?', 'A sessão atual será invalidada.', [
    { text: 'Continuar aguardando', style: 'cancel' },
    { text: 'Cancelar checkout', style: 'destructive', onPress: async () => {
      if (service && session?.id) await service.cancelCheckoutSession(session.id).catch(() => undefined);
      clearCart();
      router.replace('/sale');
    } },
  ]);

  if (!service) return <View style={styles.center}><ThemedText>Integração com a API indisponível.</ThemedText></View>;
  if (busy && !session) return <View style={styles.center}><LoadingIndicator label="Gerando checkout seguro…" size="large" /></View>;

  if (session?.status === 'completed') return <ScrollView contentContainerStyle={styles.container}>
    <AppCard accessibilityRole="summary" style={styles.checkoutCard}>
      <ThemedText type="subtitle" themeColor="success">Pagamento aprovado</ThemedText>
      <ThemedText type="title">{formatBRL(Number(session.total))}</ThemedText>
      <ThemedText>Pedido {session.order_id}</ThemedText>
      {session.operation && <ThemedText type="small">Transação {session.operation.id}</ThemedText>}
    </AppCard>
    <AppButton label="Iniciar nova venda" onPress={() => router.replace('/sale')} />
  </ScrollView>;

  return <ScrollView contentContainerStyle={styles.container}>
    <View style={styles.header}><ThemedText type="subtitle">Checkout</ThemedText><ThemedText type="small" themeColor="muted">Pedido {orderId}</ThemedText></View>
    <AppCard style={styles.checkoutCard}>
      <ThemedText type="title" style={styles.centerText}>Leia o QR Code ou aproxime o cartão</ThemedText>
      {session?.qr_code_payload && !expired && <View accessibilityLabel="QR Code para pagamento" accessibilityRole="image" style={styles.qrCode}>
        <QRCode backgroundColor="#ffffff" color="#000000" ecl="M" quietZone={tokens.spacing.sm} size={qrSize} value={session.qr_code_payload} />
      </View>}
      {expired ? <View style={styles.status}><ThemedText accessibilityRole="alert" type="subtitle" themeColor="danger">Sessão expirada</ThemedText><ThemedText themeColor="muted">Gere uma nova sessão para o mesmo pedido.</ThemedText></View> : session?.failure_reason ? <View style={styles.status}><ThemedText accessibilityRole="alert" type="subtitle" themeColor="danger">Pagamento recusado</ThemedText><ThemedText>{session.failure_reason}</ThemedText><ThemedText type="small" themeColor="muted">O cliente pode corrigir o motivo e tentar novamente com este checkout.</ThemedText></View> : <View style={styles.status}><LoadingIndicator label="Aguardando pagamento…" /><ThemedText type="small" themeColor="muted">Expira em {secondsLeft}s</ThemedText></View>}
      <View style={styles.total}><ThemedText themeColor="muted">Total do pedido</ThemedText><ThemedText type="title">{formatBRL(Number(session?.total ?? 0))}</ThemedText></View>
    </AppCard>
    {expired && <AppButton label="Gerar nova sessão" loading={busy} onPress={() => void generateSession()} />}
    <AppButton label="Cancelar checkout" variant="danger" disabled={busy} onPress={cancel} />
    <ThemedText type="small" themeColor="muted" style={styles.centerText}>A aproximação por NFC estará disponível futuramente.</ThemedText>
  </ScrollView>;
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
