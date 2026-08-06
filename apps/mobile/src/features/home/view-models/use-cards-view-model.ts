import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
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

  return {
    cards: cardsQuery.data ?? [],
    error: cardsQuery.isError ? 'Não foi possível carregar os cartões.' : undefined,
    isLoading: cardsQuery.isLoading,
    isSelecting: selection.isPending,
    load: cardsQuery.refetch,
    selectCard: selection.mutateAsync,
  };
}
