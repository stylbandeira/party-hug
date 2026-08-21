import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { dependencies } from '@/app-support/config/dependencies';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';

export default function TicketsScreen() {
  const [tickets, setTickets] = useState<Array<{ code: string; event: { name: string }; ticket_type: string | null }>>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void dependencies.ticketService?.listMine()
      .then(setTickets)
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, []);
  return <AuthenticatedScreen subtitle="Seus ingressos"><View style={styles.content}><AppText variant="title">Ingressos</AppText>{loading ? <ActivityIndicator /> : tickets.length === 0 ? <AppText color="textSecondary">Você ainda não possui ingressos.</AppText> : tickets.map((ticket) => <View key={ticket.code} style={styles.ticket}><AppText variant="captionStrong">{ticket.event.name}</AppText><AppText color="textSecondary">{ticket.ticket_type ?? 'Ingresso'} · {ticket.code}</AppText></View>)}</View></AuthenticatedScreen>;
}
const styles = StyleSheet.create({ content: { gap: tokens.spacing.md, padding: tokens.spacing.md }, ticket: { borderRadius: tokens.borderRadius.md, padding: tokens.spacing.md, backgroundColor: tokens.colors.dark.surface } });
