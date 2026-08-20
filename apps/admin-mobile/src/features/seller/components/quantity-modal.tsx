import { Image } from 'expo-image';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import type { SellerProduct } from '@/features/seller/models/sale';

export function QuantityModal({ product, quantity, onApply, onClose }: { product?: SellerProduct; quantity: number; onApply(value: number): void; onClose(): void }) {
  const colors = useTheme();
  const [value, setValue] = useState(String(quantity));
  const parsed = Number(value);
  const valid = /^\d+$/.test(value) && Number.isInteger(parsed) && parsed <= 9999;
  const closeAndApply = () => { if (valid) { onApply(parsed); onClose(); } };

  return <Modal accessibilityViewIsModal animationType="fade" onRequestClose={closeAndApply} transparent visible={Boolean(product)}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
      <Pressable accessibilityLabel="Aplicar quantidade e fechar" onPress={closeAndApply} style={styles.backdrop} />
      <View style={[styles.dialog, { backgroundColor: colors.surface }]}>
        <View style={styles.header}><AppText variant="captionStrong">{product?.name}</AppText><AppButton accessibilityLabel="Aplicar quantidade e fechar" label="×" onPress={closeAndApply} variant="ghost" /></View>
        {product?.image_url ? <Image accessibilityLabel={`Imagem de ${product.name}`} contentFit="cover" source={product.image_url} style={styles.image} /> : null}
        <AppInput autoFocus error={valid ? undefined : 'Informe um inteiro entre 0 e 9999.'} keyboardType="number-pad" label="Quantidade" maxLength={4} onChangeText={setValue} returnKeyType="done" value={value} />
        <AppText color="muted" variant="caption">Quantidade zero remove o produto do carrinho.</AppText>
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

const styles = StyleSheet.create({ backdrop: { ...StyleSheet.absoluteFill, backgroundColor: tokens.colors.static.overlay }, dialog: { alignSelf: 'center', borderRadius: tokens.borderRadius.lg, gap: tokens.spacing.md, maxWidth: 420, padding: tokens.spacing.lg, width: '88%' }, fill: { flex: 1, justifyContent: 'center' }, header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, image: { alignSelf: 'center', aspectRatio: 1.2, borderRadius: tokens.borderRadius.md, maxHeight: 180, width: '100%' } });
