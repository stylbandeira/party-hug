import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, BackHandler, FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import { dependencies } from '@/app-support/config/dependencies';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { SafeAreaContainer } from '@/components/layout/safe-area-container';
import { AppHeader } from '@/components/navigation/app-header';
import { SideMenu } from '@/components/navigation/side-menu';
import { AppText } from '@/components/ui/app-text';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { theme as tokens } from '@/core/theme/theme';
import { ProductCard } from '@/features/seller/components/product-card';
import { QuantityModal } from '@/features/seller/components/quantity-modal';
import { SellerCartBar } from '@/features/seller/components/seller-cart-bar';
import type { SellerProduct } from '@/features/seller/models/sale';
import { cartTotalInCents, useSellerCartStore } from '@/features/seller/stores/use-seller-cart-store';
import { catalogColumnCount } from '@/features/seller/view-models/catalog-layout';

export function SellerCatalogView() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [menu, setMenu] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState<SellerProduct>();
  const [busy, setBusy] = useState(false);
  const { add, decrease, discardAndSelectEvent, idempotencyKey, items, selectEvent, setQuantity } = useSellerCartStore();
  const columns = catalogColumnCount(width);
  const cardWidth = (width - tokens.spacing.lg * 2 - tokens.spacing.sm * (columns - 1)) / columns;
  const cartItems = useMemo(() => Object.values(items), [items]);
  const total = useMemo(() => cartTotalInCents(items), [items]);

  const fetchProducts = useCallback(async () => {
    if (!eventId) return;
    setLoading(true); setError(undefined);
    try { setProducts((await dependencies.sellerService!.getProducts(eventId)).filter((product) => product.available)); }
    catch { setError('O evento foi encerrado, está indisponível ou não foi possível carregar o catálogo.'); }
    finally { setLoading(false); }
  }, [eventId]);

  const load = useCallback(async () => {
    if (!eventId) return;
    if (!selectEvent(eventId)) {
      setLoading(false);
      Alert.alert('Trocar de evento?', 'Seu carrinho atual pertence a outro evento.', [
        { text: 'Manter carrinho', style: 'cancel', onPress: () => router.back() },
        { text: 'Descartar e continuar', style: 'destructive', onPress: () => { discardAndSelectEvent(eventId); void fetchProducts(); } },
      ]);
      return;
    }
    await fetchProducts();
  }, [discardAndSelectEvent, eventId, fetchProducts, router, selectEvent]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  useFocusEffect(useCallback(() => {
    if (!eventId) return;
    const timer = setInterval(() => {
      void dependencies.sellerService!.getProducts(eventId).then((nextProducts) => {
        setProducts(nextProducts.filter((product) => product.available));
        setError(undefined);
      }).catch(() => setError('O evento foi encerrado, está indisponível ou a conexão foi perdida. Tente atualizar antes de continuar.'));
    }, 15_000);
    return () => clearInterval(timer);
  }, [eventId]));
  useFocusEffect(useCallback(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!expanded) return false;
      setExpanded(false);
      return true;
    });
    return () => subscription.remove();
  }, [expanded]));

  const checkout = async () => {
    if (!eventId || cartItems.length === 0 || busy) return;
    setBusy(true);
    try {
      const order = await dependencies.sellerService!.createOrder(eventId, idempotencyKey, cartItems.map(({ product, quantity }) => ({ event_product_id: Number(product.id), expected_unit_price: product.price, quantity })));
      router.push({ pathname: '/checkout', params: { eventId, orderId: order.id } });
    } catch { Alert.alert('Venda indisponível', 'O evento, preço ou estoque mudou. Atualize o catálogo e revise o carrinho.'); await load(); }
    finally { setBusy(false); }
  };

  return <SafeAreaContainer>
    <AppHeader navigationLevel="detail" onMenuPress={() => setMenu(true)} subtitle="Catálogo do evento" title="Party Hug" />
    <SideMenu onClose={() => setMenu(false)} visible={menu} />
    {loading ? <View style={styles.state}><LoadingIndicator label="Carregando produtos…" size="large" /></View> : error ? <ErrorState description={error} onAction={() => void load()} style={styles.state} /> : products.length === 0 ? <EmptyState description="Não há produtos disponíveis para venda neste evento." onAction={() => void load()} style={styles.state} title="Catálogo vazio" /> : <FlatList contentContainerStyle={styles.list} data={products} extraData={items} key={columns} keyExtractor={(item) => item.id} numColumns={columns} columnWrapperStyle={columns > 1 ? styles.row : undefined} ListHeaderComponent={<View style={styles.heading}><AppText variant="subtitle">Produtos</AppText><AppText color="muted">Toque para adicionar ou segure para informar a quantidade.</AppText></View>} renderItem={({ item }) => <ProductCard disabled={Boolean(error)} onAdd={() => add(item)} onDecrease={() => decrease(item.id)} onLongPress={() => setEditing(item)} product={item} quantity={items[item.id]?.quantity ?? 0} width={cardWidth} />} removeClippedSubviews windowSize={7} />}
    <SellerCartBar busy={busy} disabled={Boolean(error)} expanded={expanded} items={cartItems} onCheckout={() => void checkout()} onToggle={() => setExpanded((value) => !value)} total={total} />
    <QuantityModal key={editing?.id ?? 'closed'} onApply={(quantity) => editing && !error && setQuantity(editing, quantity)} onClose={() => setEditing(undefined)} product={editing} quantity={editing ? items[editing.id]?.quantity ?? 0 : 0} />
  </SafeAreaContainer>;
}

const styles = StyleSheet.create({ heading: { gap: tokens.spacing.xs, marginBottom: tokens.spacing.md }, list: { gap: tokens.spacing.sm, padding: tokens.spacing.lg, paddingBottom: 160 }, row: { gap: tokens.spacing.sm }, state: { flex: 1, justifyContent: 'center' } });
