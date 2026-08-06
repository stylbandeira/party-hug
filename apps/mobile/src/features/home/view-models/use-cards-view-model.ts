import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { CardService } from '@/features/home/services/card-service';

export function useCardsViewModel(service: CardService = dependencies.cardService) {
  const queryClient = useQueryClient();
  const cardsQuery = useQuery({
    queryKey: ['cards'],
    queryFn: () => service.getCards(),
  });
  const selection = useMutation({
    mutationFn: (cardId: string) => service.selectCard(cardId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cards'] }),
  });
  const cards = cardsQuery.data ?? [];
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
    isLoading: cardsQuery.isLoading,
    isSelecting: selection.isPending,
    load,
    selectCard,
    state: resolveViewState({
      hasError,
      isEmpty: cards.length === 0,
      isLoading: cardsQuery.isLoading,
    }),
  };
}
