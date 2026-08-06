import { ScrollView, StyleSheet } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { theme as tokens } from '@/core/theme/theme';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';

type CardSelectorProps = {
  cards: ConsumptionCard[];
  disabled?: boolean;
  onSelect(cardId: string): void;
  selectedCardId?: string;
};

export function CardSelector({
  cards,
  disabled = false,
  onSelect,
  selectedCardId,
}: CardSelectorProps) {
  if (cards.length <= 1) return null;

  return (
    <ScrollView
      accessibilityLabel="Selecionar cartão"
      contentContainerStyle={styles.content}
      directionalLockEnabled
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      style={styles.selector}>
      {cards.map((card) => {
        const selected = card.id === selectedCardId;

        return (
          <AppButton
            accessibilityLabel={`${card.eventName ?? card.venueName}${selected ? ', selecionado' : ''}`}
            accessibilityState={{ disabled: disabled, selected }}
            disabled={disabled || selected}
            key={card.id}
            label={card.eventName ?? card.venueName}
            onPress={() => onSelect(card.id)}
            style={[styles.option, selected && styles.selectedOption]}
            variant={selected ? 'primary' : 'secondary'}
          />
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.xxs,
    paddingVertical: tokens.spacing.xs,
  },
  option: {
    maxWidth: tokens.sizes.sideMenuMaxWidth,
  },
  selectedOption: {
    opacity: 1,
  },
  selector: {
    width: '100%',
  },
});
