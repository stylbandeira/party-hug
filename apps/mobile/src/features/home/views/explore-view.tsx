import { Platform, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useState } from 'react';

import { ViewStateContent } from '@/components/feedback/view-state-content';
import { WebBadge } from '@/components/feedback/web-badge';
import { ScrollableScreen } from '@/components/layout/scrollable-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { AppHeader } from '@/components/navigation/app-header';
import { SideMenu } from '@/components/navigation/side-menu';
import { AppCard } from '@/components/ui/app-card';
import { Badge } from '@/components/ui/badge';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';
import { useCardsViewModel } from '@/features/home/view-models/use-cards-view-model';

function formatBalance(balanceInCents: number) {
  return new Intl.NumberFormat('pt-BR', { currency: 'BRL', style: 'currency' }).format(
    balanceInCents / 100,
  );
}

export function ExploreView() {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const { width } = useWindowDimensions();
  const viewModel = useCardsViewModel();
  const compact = width <= tokens.breakpoints.compact;

  return (
    <ScrollableScreen contentContainerStyle={styles.container} padded={false}>
      <AppHeader
        onMenuPress={() => setIsMenuVisible(true)}
        subtitle="Gerencie sua experiência"
        title="Party Hug"
      />
      <SideMenu onClose={() => setIsMenuVisible(false)} visible={isMenuVisible} />

      <ThemedView style={styles.content}>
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
            {viewModel.cards.map((card) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: viewModel.isSelecting, selected: card.selected }}
                disabled={viewModel.isSelecting}
                key={card.id}
                onPress={() => viewModel.selectCard(card.id)}
                style={({ pressed }) => [styles.cardPressable, pressed && styles.pressed]}>
                <AppCard
                  padding={compact ? 'md' : 'lg'}
                  variant={card.selected ? 'outlined' : 'filled'}
                  style={styles.card}>
                  <ThemedView type="surface" style={styles.cardCopy}>
                    <ThemedText type="smallBold">{card.title}</ThemedText>
                    <ThemedText type="small" themeColor="muted">
                      Final {card.lastFourDigits}
                    </ThemedText>
                  </ThemedView>
                  <ThemedView type="surface" style={styles.balance}>
                    <ThemedText type="smallBold">{formatBalance(card.balanceInCents)}</ThemedText>
                    {card.selected && (
                      <Badge label="Selecionado" variant="primary" />
                    )}
                  </ThemedView>
                </AppCard>
              </Pressable>
            ))}
          </ThemedView>
        </ViewStateContent>

        {Platform.OS === 'web' && <WebBadge />}
      </ThemedView>
    </ScrollableScreen>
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
});
