import { Platform, Pressable, StyleSheet, useWindowDimensions } from 'react-native';

import { ViewStateContent } from '@/components/feedback/view-state-content';
import { WebBadge } from '@/components/feedback/web-badge';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { AppCard } from '@/components/ui/app-card';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';
import { formatBRL } from '@/core/formatting/currency';
import { ConsumptionCardView } from '@/features/home/components/consumption-card-view';
import { useCardsViewModel } from '@/features/home/view-models/use-cards-view-model';

export function ExploreView() {
  const { width } = useWindowDimensions();
  const viewModel = useCardsViewModel();
  const compact = width <= tokens.breakpoints.compact;

  return (
    <AuthenticatedScreen
      contentContainerStyle={styles.container}
      subtitle="Gerencie sua experiência">
      <ThemedView style={styles.content}>
        <SectionHeader
          description="Escolha o cartão que será usado nas próximas compras."
          title="Seus cartões"
        />

        {viewModel.summary && (
          <AppCard padding="md" style={styles.summary} variant="outlined">
            <ThemedView type="surface" style={styles.summaryItem}>
              <ThemedText type="small" themeColor="muted">Crédito disponível</ThemedText>
              <ThemedText type="smallBold">{formatBRL(viewModel.summary.availableCredit)}</ThemedText>
            </ThemedView>
            <ThemedView type="surface" style={styles.summaryItem}>
              <ThemedText type="small" themeColor="muted">Consumido</ThemedText>
              <ThemedText type="smallBold">{formatBRL(viewModel.summary.consumedAmount)}</ThemedText>
            </ThemedView>
            <ThemedView type="surface" style={styles.summaryItem}>
              <ThemedText type="small" themeColor="muted">A pagar</ThemedText>
              <ThemedText type="smallBold">{formatBRL(viewModel.summary.amountToPay)}</ThemedText>
            </ThemedView>
          </AppCard>
        )}

        <ViewStateContent
          emptyDescription="Seus cartões aparecerão aqui quando estiverem disponíveis."
          emptyTitle="Nenhum cartão encontrado"
          error={viewModel.error}
          onRetry={viewModel.load}
          state={viewModel.state}>
          <ThemedView style={styles.cards}>
            {viewModel.cards.map((card) => {
              const selected = card.id === viewModel.selectedCardId;

              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: viewModel.isSelecting, selected }}
                  disabled={viewModel.isSelecting}
                  key={card.id}
                  onPress={() => viewModel.selectCard(card.id)}
                  style={({ pressed }) => [styles.cardPressable, pressed && styles.pressed]}>
                  <ConsumptionCardView card={card} compact={compact} selected={selected} />
                </Pressable>
              );
            })}
          </ThemedView>
        </ViewStateContent>

        {Platform.OS === 'web' && <WebBadge />}
      </ThemedView>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  cardPressable: {
    width: '100%',
  },
  cards: {
    gap: tokens.spacing.md,
    width: '100%',
  },
  container: {
    flexGrow: 1,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.lg,
  },
  content: {
    flex: 1,
    gap: tokens.spacing.lg,
    paddingHorizontal: tokens.spacing.md,
    paddingTop: tokens.spacing.xl,
  },
  pressed: {
    opacity: tokens.opacity.pressed,
  },
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.md,
    width: '100%',
  },
  summaryItem: {
    flexBasis: '28%',
    flexGrow: 1,
    gap: tokens.spacing.xs,
    minWidth: 0,
  },
});
