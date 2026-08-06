import { useQuery } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import type { HistoryService } from '@/features/history/services/history-service';

export function useHistoryViewModel(service: HistoryService = dependencies.historyService) {
  const historyQuery = useQuery({
    queryKey: ['history'],
    queryFn: () => service.getEvents(),
  });

  return {
    error: historyQuery.isError ? 'Não foi possível carregar o histórico.' : undefined,
    events: historyQuery.data ?? [],
    isLoading: historyQuery.isLoading,
    load: historyQuery.refetch,
  };
}
