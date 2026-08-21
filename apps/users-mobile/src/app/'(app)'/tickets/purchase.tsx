import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { dependencies } from '@/app-support/config/dependencies';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { AppText } from '@/components/ui/app-text';
import type { PublicEvent } from '@/features/tickets/models/ticket';

export default function TicketPurchaseScreen() {
  const params = useLocalSearchParams<{ eventId: string; name: string }>();
  const [event, setEvent] = useState<PublicEvent>();
  useEffect(() => { void dependencies.ticketService?.searchEvents(String(params.name ?? '')).then((items) => setEvent(items.find((item) => item.id === params.eventId))); }, [params.eventId, params.name]);
  return <AuthenticatedScreen navigationLevel="detail" subtitle="Compra de ingressos"><View style={styles.content}><AppText variant="title">{params.name}</AppText>{event?.ticket_types.flatMap((type) => type.batches).map((batch) => <View key={batch.id} style={styles.batch}><AppText variant="captionStrong">{batch.name}</AppText><AppText color="textSecondary">R$ {batch.ticket_price}</AppText><AppText color="textSecondary">Cada titular deve informar CPF ou passaporte.</AppText></View>)}</View></AuthenticatedScreen>;
}
const styles = StyleSheet.create({ content: { gap: 16, padding: 16 }, batch: { gap: 8, padding: 16, borderRadius: 12, backgroundColor: '#20173A' } });
