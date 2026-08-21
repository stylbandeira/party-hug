import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useAuthSession } from '@/app-support/auth/auth-session-context';
import { dependencies } from '@/app-support/config/dependencies';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { ThemedText } from '@/components/ui/themed-text';
import { formatBRL } from '@/core/formatting/currency';
import { theme as tokens } from '@/core/theme/theme';
import type { SellerEvent, SellerProduct } from '@/features/seller/models/sale';
import { useSellerCartStore } from '@/features/seller/stores/use-seller-cart-store';

export function SellerSaleView() {
  const { signOut } = useAuthSession();
  const service = dependencies.sellerService;
  const router = useRouter();
  const [events, setEvents] = useState<SellerEvent[]>([]);
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [busy, setBusy] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const { add, clear, decrease, eventId, idempotencyKey, items, remove, selectEvent } = useSellerCartStore();

  useEffect(() => {
    if (!service) return;
    void service.getEvents().then((rows) => {
      setEvents(rows);
      if (!eventId && rows[0]) selectEvent(rows[0].id);
    }).catch(() => Alert.alert('Erro', 'Não foi possível carregar os eventos.'));
  }, [eventId, selectEvent, service]);

  useEffect(() => {
    if (!service || !eventId) return;
    void service.getProducts(eventId).then(setProducts).catch(() => Alert.alert('Erro', 'Não foi possível carregar os produtos.'));
  }, [eventId, service]);

  const cartItems = useMemo(() => Object.values(items), [items]);
  const total = useMemo(() => cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0), [cartItems]);
  const groups = useMemo(() => {
    const grouped = new Map<string, SellerProduct[]>();
    products.forEach((product) => { const key = product.category?.trim() || 'Sem categoria'; grouped.set(key, [...(grouped.get(key) ?? []), product]); });
    return [...grouped.entries()];
  }, [products]);

  const checkout = async () => {
    if (!service || !eventId || cartItems.length === 0) return;
    setBusy(true);
    try {
      const order = await service.createOrder(eventId, idempotencyKey, cartItems.map(({ product, quantity }) => ({
        event_product_id: Number(product.id),
        quantity,
        expected_unit_price: product.price,
      })));
      router.push({ pathname: '/checkout', params: { orderId: order.id } });
    } catch {
      Alert.alert('Carrinho desatualizado', 'Confira preços e disponibilidade dos itens e tente novamente.');
      void service.getProducts(eventId).then(setProducts);
    } finally {
      setBusy(false);
    }
  };

  const cancelCart = () => Alert.alert('Cancelar pedido?', 'Todos os itens serão removidos.', [
    { text: 'Continuar comprando', style: 'cancel' },
    { text: 'Limpar pedido', style: 'destructive', onPress: clear },
  ]);

  const chooseEvent = (nextEventId: string) => {
    if (nextEventId === eventId) return;
    if (cartItems.length === 0) return selectEvent(nextEventId);
    Alert.alert('Trocar evento?', 'O pedido atual será limpo.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Trocar e limpar', style: 'destructive', onPress: () => selectEvent(nextEventId) },
    ]);
  };

  if (!service) return <View style={styles.center}><ThemedText>Configure EXPO_PUBLIC_DATA_SOURCE=api para usar o app do vendedor.</ThemedText></View>;

  return <ScrollView contentContainerStyle={styles.container}>
    <View style={styles.header}><View><ThemedText type="subtitle">Novo pedido</ThemedText><ThemedText type="small" themeColor="muted">Monte a lista antes de iniciar o pagamento</ThemedText></View><AppButton label="Sair" variant="ghost" onPress={() => void signOut()}/></View>
    <ThemedText type="smallBold">Evento</ThemedText>
    <ScrollView horizontal contentContainerStyle={styles.events}>{events.map((event) => <Pressable key={event.id} onPress={() => chooseEvent(event.id)} style={[styles.event, eventId === event.id && styles.selected]}><ThemedText type="smallBold">{event.name}</ThemedText></Pressable>)}</ScrollView>
    <AppCard style={styles.section}><ThemedText type="smallBold">Produtos</ThemedText>{groups.map(([category, categoryProducts]) => <View key={category} style={styles.category}><Pressable onPress={() => setCollapsed((current) => ({ ...current, [category]: !current[category] }))} style={styles.categoryHeader}><ThemedText type="smallBold">{category}</ThemedText><ThemedText>{collapsed[category] ? '＋' : '−'}</ThemedText></Pressable>{!collapsed[category] && categoryProducts.map((product) => {
      const quantity = items[product.id]?.quantity ?? 0;
      return <View key={product.id} style={[styles.product, !product.available && styles.unavailable]}><View style={styles.productCopy}><ThemedText>{product.name}</ThemedText><ThemedText type="small" themeColor="muted">{formatBRL(Number(product.price))}{!product.available ? ' · Indisponível' : ''}</ThemedText>{quantity > 0 && <ThemedText type="small">Subtotal: {formatBRL(Number(product.price) * quantity)}</ThemedText>}</View><View style={styles.quantity}><ThemedText type="smallBold">{quantity}</ThemedText><View style={styles.quantityControls}>{quantity > 0 && <AppButton label="−" variant="secondary" onPress={() => decrease(product.id)}/>}<AppButton label="+" variant="secondary" disabled={!product.available} onPress={() => add(product)}/></View>{quantity > 0 && <AppButton label="Remover" variant="ghost" onPress={() => remove(product.id)}/>}</View></View>;
    })}</View>)}</AppCard>
    <AppCard style={styles.total}><ThemedText type="small" themeColor="muted">Total do pedido</ThemedText><ThemedText type="subtitle">{formatBRL(total)}</ThemedText><AppButton label="Iniciar checkout" loading={busy} disabled={cartItems.length === 0} onPress={() => void checkout()}/><AppButton label="Cancelar pedido" variant="danger" disabled={cartItems.length === 0 || busy} onPress={cancelCart}/></AppCard>
  </ScrollView>;
}

const styles = StyleSheet.create({ container: { padding: tokens.spacing.lg, gap: tokens.spacing.lg, paddingBottom: tokens.spacing.xxl }, center: { flex: 1, justifyContent: 'center', padding: tokens.spacing.lg }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, events: { gap: tokens.spacing.sm }, event: { borderWidth: 1, borderColor: '#444', borderRadius: tokens.borderRadius.md, padding: tokens.spacing.md }, section: { gap: tokens.spacing.md }, category: { gap: tokens.spacing.md }, categoryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: tokens.spacing.sm, borderBottomWidth: 1, borderBottomColor: '#444' }, product: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.md }, unavailable: { opacity: 0.55 }, productCopy: { flex: 1 }, quantity: { alignItems: 'center', gap: tokens.spacing.xs, justifyContent: 'center', minWidth: 116 }, quantityControls: { flexDirection: 'row', gap: tokens.spacing.sm }, total: { gap: tokens.spacing.md, alignItems: 'stretch' } });
