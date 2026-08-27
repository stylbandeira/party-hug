import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { dependencies } from '@/app-support/config/dependencies';
import { useAuthSession } from '@/app-support/auth/auth-session-context';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { AppText } from '@/components/ui/app-text';
import type { PublicEvent } from '@/features/tickets/models/ticket';

export default function TicketPurchaseScreen() {
  const params = useLocalSearchParams<{ eventId: string; name: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { session } = useAuthSession();
  const [event, setEvent] = useState<PublicEvent>();
  const [batchId, setBatchId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [documents, setDocuments] = useState(['']);
  const [documentType, setDocumentType] = useState<'cpf' | 'passport'>('cpf');
  const [error, setError] = useState<string>();
  const [buying, setBuying] = useState(false);
  useEffect(() => {
    const cpf = session?.user.cpf?.trim();
    if (cpf) setDocuments((current) => [cpf, ...current.slice(1)]);
  }, [session?.user.cpf]);
  useEffect(() => {
    void dependencies.ticketService?.searchEvents(String(params.name ?? ''))
      .then((items) => setEvent(items.find((item) => item.id === params.eventId)))
      .catch(() => setEvent(undefined));
  }, [params.eventId, params.name]);
  const batches = event?.ticket_types.flatMap((type) => type.batches) ?? [];
  const selectedBatch = batches.find((batch) => batch.id === batchId) ?? batches[0];
  function changeQuantity(next: number) {
    const safeQuantity = Math.max(1, Math.min(20, next));
    setQuantity(safeQuantity);
    setDocuments((current) => Array.from({ length: safeQuantity }, (_, index) => index === 0 ? session?.user.cpf ?? current[0] ?? '' : current[index] ?? ''));
  }
  async function buy() {
    if (!selectedBatch || documents.some((document) => !document.trim())) {
      setError('Informe o documento de cada titular do ingresso.');
      return;
    }
    setBuying(true);
    setError(undefined);
    try {
      await dependencies.ticketService?.buy(String(params.eventId), documents.map((document, index) => ({
        ticket_batch_id: selectedBatch.id, document_type: index === 0 ? 'cpf' : documentType, document: document.trim(),
      })));
      setBuying(false);
      await queryClient.invalidateQueries({ queryKey: ['cards'] });
      router.replace('/home' as never);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível comprar os ingressos.');
      setBuying(false);
    }
  }
  return <AuthenticatedScreen navigationLevel="detail" subtitle="Compra de ingressos"><View style={styles.content}>
    <AppText variant="title">{params.name}</AppText><AppText color="textSecondary">A compra é gratuita nesta versão.</AppText>
    <AppText variant="captionStrong">Escolha o ingresso</AppText>
    {batches.map((batch) => <AppButton key={batch.id} label={`${batch.name} · R$ ${batch.ticket_price}`} onPress={() => setBatchId(batch.id)} variant={selectedBatch?.id === batch.id ? 'primary' : 'secondary'} />)}
    {selectedBatch && <View style={styles.batch}><AppText variant="captionStrong">Quantidade</AppText><View style={styles.quantity}><AppButton accessibilityLabel="Diminuir quantidade" icon={<SymbolView name={{ android: 'remove', ios: 'minus', web: 'remove' }} size={20} tintColor="#FFFFFF" />} label="" onPress={() => changeQuantity(quantity - 1)} variant="secondary" /><AppText variant="subtitle">{quantity}</AppText><AppButton accessibilityLabel="Aumentar quantidade" icon={<SymbolView name={{ android: 'add', ios: 'plus', web: 'add' }} size={20} tintColor="#FFFFFF" />} label="" onPress={() => changeQuantity(quantity + 1)} variant="secondary" /></View>
      <AppText color="textSecondary">Cada ingresso precisa de um CPF ou passaporte diferente.</AppText>
      <AppButton label={documentType === 'cpf' ? 'Documento: CPF' : 'Documento: passaporte'} onPress={() => setDocumentType(documentType === 'cpf' ? 'passport' : 'cpf')} variant="secondary" />
      {documents.map((document, index) => <AppInput key={index} editable={index !== 0} label={`Documento do titular ${index + 1}${index === 0 ? ' (CPF da conta)' : ''}`} value={document} onChangeText={(value) => setDocuments((current) => current.map((item, itemIndex) => itemIndex === index ? value : item))} keyboardType={index === 0 || documentType === 'cpf' ? 'number-pad' : 'default'} />)}
      {error && <AppText color="danger">{error}</AppText>}<AppButton label="Confirmar compra gratuita" loading={buying} onPress={() => void buy()} />
    </View>}
  </View></AuthenticatedScreen>;
}
const styles = StyleSheet.create({
  content: { gap: 16, padding: 16 },
  batch: { gap: 8, padding: 16, borderRadius: 12, backgroundColor: '#20173A' },
  quantity: { alignItems: 'center', flexDirection: 'row', gap: 16, justifyContent: 'center' },
});
