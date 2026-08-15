import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';
import type { HistoryService } from '@/features/history/services/history-service';

const SEARCH_DEBOUNCE_MS = 300;

function normalizeSearchTerm(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('pt-BR');
}

export function filterConsumptionEvents(events: ConsumptionEvent[], searchQuery: string) {
  const normalizedQuery = normalizeSearchTerm(searchQuery);

  if (!normalizedQuery) {
    return events;
  }

  return events.filter((event) => {
    const eventDate = new Date(event.date);
    const searchableValues = [
      event.eventName,
      event.venueName,
      ...event.items.map((item) => item.name),
      event.date.slice(0, 10),
      eventDate.toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
      eventDate.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        timeZone: 'UTC',
        year: 'numeric',
      }),
    ];

    return searchableValues.some((value) => normalizeSearchTerm(value).includes(normalizedQuery));
  });
}

export type ConsumptionEventGroup = {
  date: string;
  label: string;
  events: ConsumptionEvent[];
};

export function sortConsumptionEvents(events: ConsumptionEvent[]) {
  return [...events].sort((first, second) => Date.parse(second.date) - Date.parse(first.date));
}

export function groupConsumptionEventsByDate(events: ConsumptionEvent[]): ConsumptionEventGroup[] {
  const groups = new Map<string, ConsumptionEvent[]>();

  sortConsumptionEvents(events).forEach((event) => {
    const date = event.date.slice(0, 10);
    const dateEvents = groups.get(date) ?? [];
    dateEvents.push(event);
    groups.set(date, dateEvents);
  });

  return Array.from(groups, ([date, dateEvents]) => ({
    date,
    label: new Date(`${date}T12:00:00.000Z`).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      timeZone: 'UTC',
      year: 'numeric',
    }),
    events: dateEvents,
  }));
}

export function useHistoryViewModel(service: HistoryService = dependencies.historyService) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const historyQuery = useQuery({
    queryKey: ['history'],
    queryFn: () => service.getEvents(),
  });

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearchQuery(searchQuery), SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const allEvents = historyQuery.data ?? [];
  const events = sortConsumptionEvents(filterConsumptionEvents(allEvents, debouncedSearchQuery));
  const eventGroups = groupConsumptionEventsByDate(events);
  const hasSearchQuery = normalizeSearchTerm(debouncedSearchQuery).length > 0;

  function clearSearch() {
    setSearchQuery('');
    setDebouncedSearchQuery('');
  }

  return {
    error: historyQuery.isError ? 'Não foi possível carregar o histórico.' : undefined,
    eventGroups,
    events,
    clearSearch,
    hasNoSearchResults: hasSearchQuery && events.length === 0,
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
