import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import { createHomeSummary } from '@/features/home/models/home-summary';
import type { CardService } from '@/features/home/services/card-service';

export function useCardsViewModel(service: CardService = dependencies.cardService) {
  const queryClient = useQueryClient();
  const [selectedCardId, setSelectedCardId] = useState<string>();
  const cardsQuery = useQuery({
    queryKey: ['cards'],
    queryFn: () => service.getCards(),
  });
  const selection = useMutation({
    mutationFn: (cardId: string) => service.selectCard(cardId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cards'] }),
  });
  const cards = cardsQuery.data ?? [];
  const selectedCard = cards.find((card) => card.id === selectedCardId) ?? cards[0];
  const hasError = cardsQuery.isError || selection.isError;

  async function load() {
    selection.reset();
    await cardsQuery.refetch();
  }

  async function selectCard(cardId: string) {
    try {
      await selection.mutateAsync(cardId);
      setSelectedCardId(cardId);
    } catch {
      // React Query exposes this failure through selection.isError for the view.
    }
  }

  return {
    cards,
    error: hasError ? 'Não foi possível carregar os cartões.' : undefined,
    isLoading: cardsQuery.isLoading,
    isSelecting: selection.isPending,
    load,
    selectCard,
    selectedCardId: selectedCard?.id,
    summary: selectedCard ? createHomeSummary(selectedCard) : undefined,
    state: resolveViewState({
      hasError,
      isEmpty: cards.length === 0,
      isLoading: cardsQuery.isLoading,
    }),
  };
}
