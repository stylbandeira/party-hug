import { Platform, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ViewStateContent } from '@/components/feedback/view-state-content';
import { WebBadge } from '@/components/feedback/web-badge';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import { useCardsViewModel } from '@/features/home/view-models/use-cards-view-model';

function formatBalance(balanceInCents: number) {
  return new Intl.NumberFormat('pt-BR', { currency: 'BRL', style: 'currency' }).format(
    balanceInCents / 100,
  );
}

export function ExploreView() {
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();
  const viewModel = useCardsViewModel();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + tokens.sizes.bottomTabInset + tokens.spacing.md,
  };
  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: tokens.spacing.xxl,
      paddingBottom: tokens.spacing.lg,
    },
  });

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentInset={insets}
      contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}>
      <ThemedView style={styles.container}>
        <ThemedView style={styles.heading}>
          <ThemedText type="subtitle">Seus cartões</ThemedText>
          <ThemedText themeColor="muted" style={styles.centerText}>
            Escolha o cartão que será usado nas próximas compras.
          </ThemedText>
        </ThemedView>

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
                style={({ pressed }) => pressed && styles.pressed}>
                <ThemedView
                  type={card.selected ? 'surfaceSelected' : 'surface'}
                  style={styles.card}>
                  <ThemedView type={card.selected ? 'surfaceSelected' : 'surface'}>
                    <ThemedText type="smallBold">{card.title}</ThemedText>
                    <ThemedText type="small" themeColor="muted">
                      Final {card.lastFourDigits}
                    </ThemedText>
                  </ThemedView>
                  <ThemedView
                    type={card.selected ? 'surfaceSelected' : 'surface'}
                    style={styles.balance}>
                    <ThemedText type="smallBold">{formatBalance(card.balanceInCents)}</ThemedText>
                    {card.selected && (
                      <ThemedText type="small" themeColor="muted">
                        Selecionado
                      </ThemedText>
                    )}
                  </ThemedView>
                </ThemedView>
              </Pressable>
            ))}
          </ThemedView>
        </ViewStateContent>

        {Platform.OS === 'web' && <WebBadge />}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  balance: {
    alignItems: 'flex-end',
  },
  card: {
    alignItems: 'center',
    borderRadius: tokens.borderRadius.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: tokens.spacing.lg,
  },
  cards: {
    gap: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
  },
  centerText: {
    textAlign: 'center',
  },
  container: {
    flexGrow: 1,
    maxWidth: tokens.sizes.contentMaxWidth,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  heading: {
    alignItems: 'center',
    gap: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
    paddingVertical: tokens.spacing.xxl,
  },
  pressed: {
    opacity: tokens.opacity.pressed,
  },
  scrollView: {
    flex: 1,
  },
});
