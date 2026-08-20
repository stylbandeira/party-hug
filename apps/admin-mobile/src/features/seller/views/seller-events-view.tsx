import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { dependencies } from '@/app-support/config/dependencies';
import { ROUTES } from '@/app-support/navigation/routes';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { AppText } from '@/components/ui/app-text';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { theme as tokens } from '@/core/theme/theme';
import type { SellerEvent } from '@/features/seller/models/sale';
import { getSellerEventAvailability } from '@/features/seller/view-models/seller-event-availability';

const eventDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' });

export function SellerEventsView() {
  const router = useRouter();
  const [events, setEvents] = useState<SellerEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { setEvents(await dependencies.sellerService!.getEvents()); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  return <AuthenticatedScreen navigationLevel="detail" subtitle="Selecione um evento">
    <View style={styles.content}>
      <View style={styles.heading}><AppText variant="subtitle">Vender produtos</AppText><AppText color="muted">Somente eventos atribuídos a você são exibidos.</AppText></View>
      {loading && <LoadingIndicator label="Carregando eventos…" size="large" />}
      {!loading && error && <ErrorState description="Não foi possível atualizar seus eventos." onAction={() => void load()} />}
      {!loading && !error && events.length === 0 && <EmptyState title="Nenhum evento atribuído" description="Quando um estabelecimento atribuir você a um evento, ele aparecerá aqui." onAction={() => void load()} />}
      {!loading && !error && events.map((event) => {
        const availability = getSellerEventAvailability(event);
        const available = availability === 'available';
        const stateLabel = available ? 'Disponível para venda' : availability === 'future' ? 'Disponível após o início' : 'Evento encerrado';
        return <AppCard key={event.id} variant="outlined" style={styles.card}>
          <AppText variant="captionStrong">{event.name}</AppText>
          <AppText color="muted" variant="caption">Início: {event.starts_at ? eventDate.format(new Date(event.starts_at)) : 'não informado'}</AppText>
          <AppText color={available ? 'success' : availability === 'closed' ? 'danger' : 'warning'} variant="captionStrong">{stateLabel}</AppText>
          <AppButton accessibilityHint={available ? 'Abre o catálogo do evento' : stateLabel} accessibilityLabel={`Selecionar ${event.name}`} disabled={!available} label={available ? 'Abrir catálogo' : 'Indisponível'} onPress={() => router.push(ROUTES.sellerCatalog({ eventId: event.id }))} />
        </AppCard>;
      })}
    </View>
  </AuthenticatedScreen>;
}

const styles = StyleSheet.create({ card: { gap: tokens.spacing.sm }, content: { gap: tokens.spacing.md, padding: tokens.spacing.lg }, heading: { gap: tokens.spacing.xs } });
