import { Platform, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ViewStateContent } from '@/components/feedback/view-state-content';
import { WebBadge } from '@/components/feedback/web-badge';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/core/theme/theme';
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
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: Spacing.six,
      paddingBottom: Spacing.four,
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
          <ThemedText themeColor="textSecondary" style={styles.centerText}>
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
                  type={card.selected ? 'backgroundSelected' : 'backgroundElement'}
                  style={styles.card}>
                  <ThemedView type={card.selected ? 'backgroundSelected' : 'backgroundElement'}>
                    <ThemedText type="smallBold">{card.title}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      Final {card.lastFourDigits}
                    </ThemedText>
                  </ThemedView>
                  <ThemedView
                    type={card.selected ? 'backgroundSelected' : 'backgroundElement'}
                    style={styles.balance}>
                    <ThemedText type="smallBold">{formatBalance(card.balanceInCents)}</ThemedText>
                    {card.selected && (
                      <ThemedText type="small" themeColor="textSecondary">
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
    borderRadius: Radius.medium,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.four,
  },
  cards: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  centerText: {
    textAlign: 'center',
  },
  container: {
    flexGrow: 1,
    maxWidth: MaxContentWidth,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  heading: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
  },
  pressed: {
    opacity: 0.75,
  },
  scrollView: {
    flex: 1,
  },
});
