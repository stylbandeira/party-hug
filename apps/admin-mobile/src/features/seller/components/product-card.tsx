import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { AppText } from '@/components/ui/app-text';
import { formatBRLFromCents } from '@/core/formatting/currency';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import type { SellerProduct } from '@/features/seller/models/sale';
import { priceToCents } from '@/features/seller/stores/use-seller-cart-store';

export function ProductCard({ product, quantity, width, disabled = false, onAdd, onDecrease, onLongPress }: { product: SellerProduct; quantity: number; width: number; disabled?: boolean; onAdd(): void; onDecrease(): void; onLongPress(): void }) {
  const colors = useTheme();
  const [imageFailed, setImageFailed] = useState(false);
  return <Pressable accessibilityHint="Segure para informar a quantidade" accessibilityLabel={`${product.name}, ${formatBRLFromCents(priceToCents(product.price))}`} accessibilityState={{ disabled }} delayLongPress={450} disabled={disabled} onLongPress={onLongPress} style={[styles.card, disabled && styles.disabled, { borderColor: colors.border, width }]}>
    {product.image_url && !imageFailed ? <Image accessibilityLabel={`Imagem de ${product.name}`} contentFit="cover" onError={() => setImageFailed(true)} source={product.image_url} style={styles.image} /> : <View accessibilityLabel="Produto sem imagem" style={[styles.image, styles.placeholder, { backgroundColor: colors.backgroundSecondary }]}><AppText color="muted" variant="caption">Sem imagem</AppText></View>}
    <AppText numberOfLines={2} style={styles.name} variant="captionStrong">{product.name}</AppText>
    <AppText color="primary" variant="captionStrong">{formatBRLFromCents(priceToCents(product.price))}</AppText>
    <View style={styles.quantity}>
      <AppText accessibilityLabel={`${quantity} unidades`} variant="captionStrong">{quantity}</AppText>
      <View style={styles.controls}>
        <AppButton accessibilityLabel={`Remover uma unidade de ${product.name}`} disabled={disabled || quantity === 0} label="−" onPress={onDecrease} style={styles.control} variant="secondary" />
        <AppButton accessibilityLabel={`Adicionar uma unidade de ${product.name}`} disabled={disabled} label="+" onPress={onAdd} style={styles.control} variant="secondary" />
      </View>
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({ card: { borderRadius: tokens.borderRadius.md, borderWidth: 1, gap: tokens.spacing.xs, minHeight: 240, padding: tokens.spacing.sm }, control: { minHeight: 44, minWidth: 44, paddingHorizontal: tokens.spacing.xs }, controls: { flexDirection: 'row', gap: tokens.spacing.xs }, disabled: { opacity: tokens.opacity.disabled }, image: { aspectRatio: 1.2, borderRadius: tokens.borderRadius.sm, width: '100%' }, name: { minHeight: 40 }, placeholder: { alignItems: 'center', justifyContent: 'center' }, quantity: { alignItems: 'center', gap: tokens.spacing.xs, justifyContent: 'center' } });
