import { useRef } from 'react';
import { FlatList, Pressable, StyleSheet, useWindowDimensions } from 'react-native';

import { theme as tokens } from '@/core/theme/theme';
import { ConsumptionCardView } from '@/features/home/components/consumption-card-view';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';

type CardSelectorProps = {
  cards: ConsumptionCard[];
  disabled?: boolean;
  onSelect(cardId: string): void;
  selectedCardId?: string;
};

export function CardSelector({ cards, disabled = false, onSelect, selectedCardId }: CardSelectorProps) {
  const listRef = useRef<FlatList<ConsumptionCard>>(null);
  const { width } = useWindowDimensions();
  const layout = getCardCarouselLayout(width);
  const initialIndex = Math.max(cards.findIndex((card) => card.id === selectedCardId), 0);

  return (
    <FlatList
      accessibilityLabel="Selecionar cartão"
      contentContainerStyle={styles.content}
      data={cards}
      decelerationRate="fast"
      directionalLockEnabled
      extraData={{ disabled, selectedCardId }}
      getItemLayout={(_, index) => ({
        index,
        length: layout.snapInterval,
        offset: layout.snapInterval * index,
      })}
      horizontal
      initialScrollIndex={initialIndex}
      keyExtractor={(card) => card.id}
      nestedScrollEnabled
      onMomentumScrollEnd={(event) => {
        if (disabled) return;

        const index = getCardIndexForOffset(
          event.nativeEvent.contentOffset.x,
          layout.snapInterval,
          cards.length,
        );
        const card = cards[index];

        if (card && card.id !== selectedCardId) onSelect(card.id);
      }}
      ref={listRef}
      removeClippedSubviews={false}
      renderItem={({ index, item: card }) => {
        const selected = card.id === selectedCardId;
        const depthStyle = getCardDepthStyle(selected);

        return (
          <Pressable
            accessibilityHint="Toque para usar este cartão"
            accessibilityLabel={card.eventName ?? card.venueName}
            accessibilityRole="button"
            accessibilityState={{ disabled, selected }}
            disabled={disabled}
            onPress={() => {
              listRef.current?.scrollToIndex({ animated: true, index });
              if (!selected) onSelect(card.id);
            }}
            style={({ pressed }) => [
              styles.cardButton,
              { width: layout.cardWidth },
              depthStyle,
              pressed && !disabled && styles.pressed,
            ]}>
            <ConsumptionCardView card={card} layoutWidth={layout.cardWidth} selected={selected} />
          </Pressable>
        );
      }}
      showsHorizontalScrollIndicator={false}
      snapToAlignment="start"
      snapToInterval={layout.snapInterval}
      style={styles.selector}
    />
  );
}

export function getCardCarouselLayout(viewportWidth: number) {
  const availableWidth = Math.max(viewportWidth - tokens.spacing.md * 2, 0);
  const peek = availableWidth <= tokens.breakpoints.compact ? tokens.spacing.lg : tokens.spacing.xl;
  const cardWidth = Math.min(
    tokens.sizes.consumptionCard.maxWidth,
    Math.max(availableWidth - peek, 0),
  );

  return { cardWidth, snapInterval: Math.max(cardWidth - tokens.spacing.sm, 0) };
}

export function getCardDepthStyle(selected: boolean) {
  return selected
    ? { opacity: 1, transform: [{ scale: 1 }, { translateY: 0 }], zIndex: 2 }
    : { opacity: 0.62, transform: [{ scale: 0.94 }, { translateY: tokens.spacing.sm }], zIndex: 1 };
}

export function getCardIndexForOffset(offset: number, snapInterval: number, cardCount: number) {
  if (cardCount <= 0 || snapInterval <= 0) return 0;

  return Math.min(Math.max(Math.round(offset / snapInterval), 0), cardCount - 1);
}

const styles = StyleSheet.create({
  cardButton: {
    borderRadius: tokens.borderRadius.lg,
    marginRight: -tokens.spacing.sm,
  },
  content: {
    paddingRight: tokens.spacing.xl,
    paddingVertical: tokens.spacing.md,
  },
  pressed: {
    opacity: tokens.opacity.pressed,
  },
  selector: {
    overflow: 'visible',
    width: '100%',
  },
});
