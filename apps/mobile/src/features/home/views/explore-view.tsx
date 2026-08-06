import { Platform, Pressable, StyleSheet, useWindowDimensions } from 'react-native';

import { ViewStateContent } from '@/components/feedback/view-state-content';
import { WebBadge } from '@/components/feedback/web-badge';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { AppCard } from '@/components/ui/app-card';
import { Badge } from '@/components/ui/badge';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';
import { formatBRL } from '@/core/formatting/currency';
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
                  <AppCard
                    padding={compact ? 'md' : 'lg'}
                    variant={selected ? 'outlined' : 'filled'}
                    style={styles.card}>
                    <ThemedView type="surface" style={styles.cardCopy}>
                      <ThemedText type="smallBold">{card.eventName ?? card.venueName}</ThemedText>
                      <ThemedText type="small" themeColor="muted">
                        {card.customerName} · {card.venueName}
                      </ThemedText>
                    </ThemedView>
                    <ThemedView type="surface" style={styles.balance}>
                      <ThemedText type="smallBold">A pagar {formatBRL(card.amountToPay)}</ThemedText>
                      {selected && <Badge label="Selecionado" variant="primary" />}
                    </ThemedView>
                  </AppCard>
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
  balance: {
    alignItems: 'flex-end',
  },
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    justifyContent: 'space-between',
    width: '100%',
  },
  cardCopy: {
    flex: 1,
    minWidth: 0,
  },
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
