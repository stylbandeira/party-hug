import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { ROUTES } from '@/app-support/navigation/routes';
import { ViewStateContent } from '@/components/feedback/view-state-content';
import { WebBadge } from '@/components/feedback/web-badge';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';
import { featureScreenStyles } from '@/core/theme/feature-screen-styles';
import { CardSelector } from '@/features/home/components/card-selector';
import { ConsumptionCardView } from '@/features/home/components/consumption-card-view';
import { HomeFinancialSummary } from '@/features/home/components/home-financial-summary';
import { useCardsViewModel } from '@/features/home/view-models/use-cards-view-model';
import { AppInput } from '@/components/ui/app-input';
import { AppButton } from '@/components/ui/app-button';
import { AppText } from '@/components/ui/app-text';
import { dependencies } from '@/app-support/config/dependencies';

export function ExploreView() {
  const router = useRouter();
  const viewModel = useCardsViewModel();
  const [search, setSearch] = useState('');
  const [events, setEvents] = useState<Array<{ id: string; name: string; starts_at: string }>>([]);
  const [focusedCard, setFocusedCard] = useState<typeof viewModel.selectedCard>();
  async function findEvents() {
    if (!search.trim()) return;
    try {
      setEvents(await dependencies.ticketService?.searchEvents(search.trim()) ?? []);
    } catch {
      setEvents([]);
    }
  }

  return (
    <AuthenticatedScreen
      contentContainerStyle={featureScreenStyles.scrollContent}
      subtitle="Gerencie sua experiência">
      <ThemedView style={featureScreenStyles.content}>
        <SectionHeader
          description="Escolha o cartão que será usado nas próximas compras."
          title="Seus cartões"
        />
        <ViewStateContent
          emptyDescription="Seus cartões aparecerão aqui quando estiverem disponíveis."
          emptyTitle="Nenhum cartão encontrado"
          error={viewModel.error}
          onRetry={viewModel.load}
          state={viewModel.state}>
          <ThemedView style={styles.cards}>
            <CardSelector
              cards={viewModel.cards}
              disabled={viewModel.isSelecting}
              onSelect={viewModel.selectCard}
              onOpen={setFocusedCard}
              selectedCardId={viewModel.selectedCardId}
            />

            {viewModel.summary && (
              <HomeFinancialSummary
                hasAmountToPay={viewModel.hasAmountToPay}
                onPressDetails={() => {
                  if (viewModel.selectedCard) {
                    router.navigate(
                      ROUTES.historyDetails({ eventId: viewModel.selectedCard.eventId }),
                    );
                  }
                }}
                summary={viewModel.summary}
              />
            )}
          </ThemedView>
        </ViewStateContent>

        <View style={styles.searchSection}>
          <AppInput label="Encontrar uma balada" placeholder="Digite o nome da balada" value={search}
            onChangeText={setSearch} onSubmitEditing={() => void findEvents()} returnKeyType="search" />
          <AppButton label="Buscar baladas" onPress={() => void findEvents()} />
          {events.map((event) => (
            <Pressable key={event.id} onPress={() => router.push({ pathname: '/tickets/purchase', params: { eventId: event.id, name: event.name } } as never)} style={styles.event}>
              <AppText variant="captionStrong">{event.name}</AppText>
              <AppText color="textSecondary">Comprar ingressos</AppText>
            </Pressable>
          ))}
          {search.trim() !== '' && events.length === 0 && <AppText color="textSecondary">Nenhuma balada publicada encontrada.</AppText>}
        </View>

        <Modal animationType="fade" onRequestClose={() => setFocusedCard(undefined)} transparent visible={Boolean(focusedCard)}>
          <BlurView intensity={55} tint="dark" style={styles.modalBackdrop}>
            <Pressable accessibilityLabel="Fechar cartão" onPress={() => setFocusedCard(undefined)} style={styles.modalDismiss} />
            <Pressable onPress={(event) => event.stopPropagation()} style={styles.modalCard}>
              {focusedCard && <ConsumptionCardView card={focusedCard} layoutWidth={320} selected />}
              <AppText variant="captionStrong">Ações do cartão</AppText>
              <AppButton disabled={focusedCard?.status !== 'active'} label="Ler QR Code para pagar" onPress={() => { setFocusedCard(undefined); router.navigate(ROUTES.paymentScanner); }} />
              <AppButton disabled label="Adicionar à Carteira Google · Em breve" variant="secondary" />
            </Pressable>
          </BlurView>
        </Modal>

        {Platform.OS === 'web' && <WebBadge />}
      </ThemedView>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  cards: {
    gap: tokens.spacing.md,
    width: '100%',
  },
  event: { borderRadius: tokens.borderRadius.md, padding: tokens.spacing.md, backgroundColor: tokens.colors.dark.surface, gap: tokens.spacing.xs },
  searchSection: { alignSelf: 'flex-end', gap: tokens.spacing.sm, maxWidth: 420, width: '100%' },
  modalBackdrop: { alignItems: 'center', backgroundColor: '#160B3BCC', flex: 1, justifyContent: 'center', padding: tokens.spacing.md },
  modalDismiss: { ...StyleSheet.absoluteFill },
  modalCard: { backgroundColor: tokens.colors.static.cardPearl, borderRadius: tokens.borderRadius.lg, gap: tokens.spacing.md, maxWidth: 420, padding: tokens.spacing.md, width: '100%' },
});
