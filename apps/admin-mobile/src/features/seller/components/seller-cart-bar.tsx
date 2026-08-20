import { Image } from 'expo-image';
import { useMemo } from 'react';
import { PanResponder, ScrollView, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { AppText } from '@/components/ui/app-text';
import { formatBRLFromCents } from '@/core/formatting/currency';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import type { SellerCartItem } from '@/features/seller/stores/use-seller-cart-store';
import { priceToCents } from '@/features/seller/stores/use-seller-cart-store';

export function SellerCartBar({ expanded, items, total, busy, disabled = false, onCheckout, onToggle }: { expanded: boolean; items: SellerCartItem[]; total: number; busy: boolean; disabled?: boolean; onCheckout(): void; onToggle(): void }) {
  const colors = useTheme();
  const panResponder = useMemo(() => PanResponder.create({ onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 12, onPanResponderRelease: (_, gesture) => { if ((!expanded && gesture.dy < -24) || (expanded && gesture.dy > 24)) onToggle(); } }), [expanded, onToggle]);
  return <View accessibilityLabel="Resumo do carrinho" style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
    <View accessibilityLabel="Arraste para expandir ou retrair o carrinho" accessible {...panResponder.panHandlers} style={[styles.handle, { backgroundColor: colors.border }]} />
    <AppButton accessibilityHint={expanded ? 'Recolhe os itens do carrinho' : 'Mostra os itens do carrinho'} accessibilityLabel={expanded ? 'Recolher carrinho' : 'Expandir carrinho'} label={expanded ? '⌄ Recolher' : '⌃ Ver carrinho'} onPress={onToggle} variant="ghost" />
    {expanded && <ScrollView accessibilityLabel="Itens do carrinho" style={styles.items}>{items.map(({ product, quantity }) => <View key={product.id} style={styles.item}>
      {product.image_url ? <Image source={product.image_url} style={styles.thumb} /> : <View style={[styles.thumb, { backgroundColor: colors.backgroundSecondary }]} />}
      <View style={styles.copy}><AppText numberOfLines={2} variant="captionStrong">{product.name}</AppText><AppText color="muted" variant="caption">{quantity} × {formatBRLFromCents(priceToCents(product.price))}</AppText></View>
      <AppText variant="captionStrong">{formatBRLFromCents(priceToCents(product.price) * quantity)}</AppText>
    </View>)}</ScrollView>}
    <View style={styles.total}><View><AppText color="muted" variant="caption">Total</AppText><AppText variant="subtitle">{formatBRLFromCents(total)}</AppText></View><AppButton accessibilityLabel="Pagamento" disabled={disabled || items.length === 0} label="Pagamento →" loading={busy} onPress={onCheckout} /></View>
  </View>;
}

const styles = StyleSheet.create({ container: { borderTopLeftRadius: tokens.borderRadius.lg, borderTopRightRadius: tokens.borderRadius.lg, borderWidth: 1, bottom: 0, left: 0, maxHeight: '72%', padding: tokens.spacing.sm, position: 'absolute', right: 0 }, copy: { flex: 1 }, handle: { alignSelf: 'center', borderRadius: tokens.borderRadius.pill, height: 5, marginTop: tokens.spacing.xs, width: 48 }, item: { alignItems: 'center', flexDirection: 'row', gap: tokens.spacing.sm, paddingVertical: tokens.spacing.sm }, items: { maxHeight: 280 }, thumb: { borderRadius: tokens.borderRadius.sm, height: 48, width: 48 }, total: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', padding: tokens.spacing.sm } });
