import { useRef, useState } from 'react';
import { Animated, FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { theme as tokens } from '@/core/theme/theme';
import { ConsumptionCardView } from '@/features/home/components/consumption-card-view';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';

type CardSelectorProps = {
  cards: ConsumptionCard[];
  disabled?: boolean;
  onSelect(cardId: string): void;
  onOpen?(card: ConsumptionCard): void;
  selectedCardId?: string;
};

export const CARD_DEPTH = {
  inactiveOpacity: 0.62,
  inactiveScale: 0.94,
  inactiveTranslateY: tokens.spacing.sm,
} as const;

export function CardSelector({ cards, disabled = false, onOpen, onSelect, selectedCardId }: CardSelectorProps) {
  const listRef = useRef<FlatList<ConsumptionCard>>(null);
  const [scrollX] = useState(() => new Animated.Value(0));
  const { width } = useWindowDimensions();
  const layout = getCardCarouselLayout(width);
  const initialIndex = Math.max(cards.findIndex((card) => card.id === selectedCardId), 0);

  return (
    <View style={styles.selectorWrap}>
    <Animated.FlatList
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
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: true,
      })}
      ref={listRef}
      removeClippedSubviews={false}
      renderItem={({ index, item: card }) => {
        const selected = card.id === selectedCardId;
        const inputRange = [
          (index - 1) * layout.snapInterval,
          index * layout.snapInterval,
          (index + 1) * layout.snapInterval,
        ];
        const opacity = scrollX.interpolate({
          extrapolate: 'clamp',
          inputRange,
          outputRange: [CARD_DEPTH.inactiveOpacity, 1, CARD_DEPTH.inactiveOpacity],
        });
        const scale = scrollX.interpolate({
          extrapolate: 'clamp',
          inputRange,
          outputRange: [CARD_DEPTH.inactiveScale, 1, CARD_DEPTH.inactiveScale],
        });
        const translateY = scrollX.interpolate({
          extrapolate: 'clamp',
          inputRange,
          outputRange: [CARD_DEPTH.inactiveTranslateY, 0, CARD_DEPTH.inactiveTranslateY],
        });

        return (
          <Animated.View
            style={[
              styles.cardLayer,
              { opacity, transform: [{ scale }, { translateY }], width: layout.cardWidth },
              { zIndex: selected ? 2 : 1 },
            ]}>
            <Pressable
              accessibilityHint="Toque para usar este cartão"
              accessibilityLabel={card.eventName ?? card.venueName}
              accessibilityRole="button"
              accessibilityState={{ disabled, selected }}
              disabled={disabled}
              onPress={() => {
                listRef.current?.scrollToIndex({ animated: true, index });
                if (!selected) onSelect(card.id);
                onOpen?.(card);
              }}
              style={({ pressed }) => [
                styles.cardButton,
                pressed && !disabled && styles.pressed,
              ]}>
              <ConsumptionCardView card={card} layoutWidth={layout.cardWidth} selected={selected} />
            </Pressable>
          </Animated.View>
        );
      }}
      scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false}
      snapToAlignment="start"
      snapToInterval={layout.snapInterval}
      style={styles.selector}
    />
    <View accessibilityLabel="Posição do cartão" style={styles.dots}>{cards.map((card) => <View key={card.id} style={[styles.dot, card.id === selectedCardId && styles.dotActive]} />)}</View>
    </View>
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

export function getCardIndexForOffset(offset: number, snapInterval: number, cardCount: number) {
  if (cardCount <= 0 || snapInterval <= 0) return 0;

  return Math.min(Math.max(Math.round(offset / snapInterval), 0), cardCount - 1);
}

const styles = StyleSheet.create({
  cardButton: {
    borderRadius: tokens.borderRadius.lg,
    width: '100%',
  },
  cardLayer: {
    marginRight: -tokens.spacing.sm,
  },
  content: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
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
  selectorWrap: { width: '100%' },
  dots: { alignItems: 'center', flexDirection: 'row', gap: tokens.spacing.sm, justifyContent: 'center', paddingBottom: tokens.spacing.xs },
  dot: { backgroundColor: '#5A536D', borderRadius: tokens.borderRadius.pill, height: 8, width: 8 },
  dotActive: { backgroundColor: '#A477FF', width: 20 },
});
