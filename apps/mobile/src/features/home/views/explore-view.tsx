import { useRouter } from 'expo-router';
import { Platform, StyleSheet, useWindowDimensions } from 'react-native';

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

export function ExploreView() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const viewModel = useCardsViewModel();
  const compact = width <= tokens.breakpoints.compact;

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
              selectedCardId={viewModel.selectedCardId}
            />

            {viewModel.selectedCard && (
              <ConsumptionCardView card={viewModel.selectedCard} compact={compact} selected />
            )}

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
});
