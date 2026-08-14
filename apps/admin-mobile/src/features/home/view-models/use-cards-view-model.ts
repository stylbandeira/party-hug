import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';
import { createHomeSummary } from '@/features/home/models/home-summary';
import type { CardSelectionService } from '@/features/home/services/card-selection-service';
import type { CardService } from '@/features/home/services/card-service';

type CardsState = {
  cards: ConsumptionCard[];
  selectedCardId?: string;
};

export function deriveHomeCardState(cards: ConsumptionCard[], selectedCardId?: string) {
  const selectedCard = cards.find((card) => card.id === selectedCardId);
  const summary = selectedCard ? createHomeSummary(selectedCard) : undefined;

  return {
    hasAmountToPay: Boolean(summary?.amountToPay),
    selectedCard,
    summary,
  };
}

export const CARDS_QUERY_KEY = ['cards'] as const;

export async function loadCardsState(
  service: CardService,
  selectionService: CardSelectionService,
): Promise<CardsState> {
  const [cards, savedCardId] = await Promise.all([
    service.getCards(),
    selectionService.getSelectedCardId(),
  ]);
  const activeCards = cards.filter((card) => card.status === 'active');
  const selectedCard =
    activeCards.find((card) => card.id === savedCardId) ?? activeCards[0];

  if (selectedCard && selectedCard.id !== savedCardId) {
    await selectionService.select(selectedCard.id);
  } else if (!selectedCard && savedCardId) {
    await selectionService.clear();
  }

  return { cards: activeCards, selectedCardId: selectedCard?.id };
}

export function useCardsViewModel(
  service: CardService = dependencies.cardService,
  selectionService: CardSelectionService = dependencies.cardSelectionService,
) {
  const queryClient = useQueryClient();
  const cardsQuery = useQuery({
    queryKey: CARDS_QUERY_KEY,
    queryFn: () => loadCardsState(service, selectionService),
  });
  const selection = useMutation({
    async mutationFn(cardId: string) {
      await service.selectCard(cardId);
      await selectionService.select(cardId);
      return cardId;
    },
    onSuccess: (cardId) => {
      queryClient.setQueryData<CardsState>(CARDS_QUERY_KEY, (current) =>
        current ? { ...current, selectedCardId: cardId } : current,
      );
    },
  });
  const cards = cardsQuery.data?.cards ?? [];
  const { hasAmountToPay, selectedCard, summary } = deriveHomeCardState(
    cards,
    cardsQuery.data?.selectedCardId,
  );
  const hasError = cardsQuery.isError || selection.isError;

  async function load() {
    selection.reset();
    await cardsQuery.refetch();
  }

  async function selectCard(cardId: string) {
    try {
      await selection.mutateAsync(cardId);
    } catch {
      // React Query exposes this failure through selection.isError for the view.
    }
  }

  return {
    cards,
    error: hasError ? 'Não foi possível carregar os cartões.' : undefined,
    hasAmountToPay,
    isLoading: cardsQuery.isLoading,
    isSelecting: selection.isPending,
    load,
    selectCard,
    selectedCard,
    selectedCardId: cardsQuery.data?.selectedCardId,
    summary,
    state: resolveViewState({
      hasError,
      isEmpty: cards.length === 0,
      isLoading: cardsQuery.isLoading,
    }),
  };
}
