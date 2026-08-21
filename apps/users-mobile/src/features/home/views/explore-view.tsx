import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { ROUTES } from '@/app-support/navigation/routes';
import { ViewStateContent } from '@/components/feedback/view-state-content';
import { WebBadge } from '@/components/feedback/web-badge';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';
import { featureScreenStyles } from '@/core/theme/feature-screen-styles';
import { CardSelector } from '@/features/home/components/card-selector';
import { CardActions } from '@/features/home/components/card-actions';
import { HomeFinancialSummary } from '@/features/home/components/home-financial-summary';
import { useCardsViewModel } from '@/features/home/view-models/use-cards-view-model';
import { AppInput } from '@/components/ui/app-input';
import { AppText } from '@/components/ui/app-text';
import { dependencies } from '@/app-support/config/dependencies';

export function ExploreView() {
  const router = useRouter();
  const viewModel = useCardsViewModel();
  const [search, setSearch] = useState('');
  const [events, setEvents] = useState<Array<{ id: string; name: string; starts_at: string }>>([]);
  async function findEvents() {
    if (search.trim()) setEvents(await dependencies.ticketService?.searchEvents(search.trim()) ?? []);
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
        <AppInput label="Encontrar uma balada" placeholder="Digite o nome da balada" value={search}
          onChangeText={setSearch} onSubmitEditing={() => void findEvents()} returnKeyType="search" />
        {events.map((event) => (
          <Pressable key={event.id} onPress={() => router.push({ pathname: '/tickets/purchase', params: { eventId: event.id, name: event.name } } as never)} style={styles.event}>
            <AppText variant="captionStrong">{event.name}</AppText>
            <AppText color="textSecondary">Comprar ingressos</AppText>
          </Pressable>
        ))}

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
            {viewModel.selectedCard && (
              <CardActions
                card={viewModel.selectedCard}
                onPay={() => router.navigate(ROUTES.paymentScanner)}
              />
            )}
          </ThemedView>
        </ViewStateContent>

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
});
