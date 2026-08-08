import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';
import type { HistoryService } from '@/features/history/services/history-service';

function normalizeSearchTerm(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

export function filterConsumptionEvents(events: ConsumptionEvent[], searchQuery: string) {
  const normalizedQuery = normalizeSearchTerm(searchQuery.trim());

  if (!normalizedQuery) {
    return events;
  }

  return events.filter((event) =>
    [event.eventName, event.venueName, ...event.items.map((item) => item.name)].some((value) =>
      normalizeSearchTerm(value).includes(normalizedQuery),
    ),
  );
}

export function useHistoryViewModel(service: HistoryService = dependencies.historyService) {
  const [searchQuery, setSearchQuery] = useState('');
  const historyQuery = useQuery({
    queryKey: ['history'],
    queryFn: () => service.getEvents(),
  });
  const allEvents = historyQuery.data ?? [];
  const events = filterConsumptionEvents(allEvents, searchQuery);

  return {
    error: historyQuery.isError ? 'Não foi possível carregar o histórico.' : undefined,
    events,
    isLoading: historyQuery.isLoading,
    load: historyQuery.refetch,
    searchQuery,
    setSearchQuery,
    state: resolveViewState({
      hasError: historyQuery.isError,
      isEmpty: allEvents.length === 0,
      isLoading: historyQuery.isLoading,
    }),
  };
}
