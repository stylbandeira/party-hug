import { useQuery } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { HistoryService } from '@/features/history/services/history-service';

export function useHistoryViewModel(service: HistoryService = dependencies.historyService) {
  const historyQuery = useQuery({
    queryKey: ['history'],
    queryFn: () => service.getEvents(),
  });
  const events = historyQuery.data ?? [];

  return {
    error: historyQuery.isError ? 'Não foi possível carregar o histórico.' : undefined,
    events,
    isLoading: historyQuery.isLoading,
    load: historyQuery.refetch,
    state: resolveViewState({
      hasError: historyQuery.isError,
      isEmpty: events.length === 0,
      isLoading: historyQuery.isLoading,
    }),
  };
}
