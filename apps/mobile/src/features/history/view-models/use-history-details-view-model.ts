import { useQuery } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';
import type { HistoryService } from '@/features/history/services/history-service';

export function findConsumptionEvent(events: ConsumptionEvent[], eventId?: string) {
  return events.find((event) => event.id === eventId);
}

export function getEventPaymentSummary(event: ConsumptionEvent) {
  return event.status === 'closed'
    ? { label: 'Pago', amount: event.amountPaid }
    : { label: 'Excedente', amount: Math.max(event.consumedAmount - event.creditAmount, 0) };
}

export function useHistoryDetailsViewModel(
  eventId?: string,
  service: HistoryService = dependencies.historyService,
) {
  const historyQuery = useQuery({
    queryKey: ['history'],
    queryFn: () => service.getEvents(),
  });
  const event = findConsumptionEvent(historyQuery.data ?? [], eventId);
  const eventWasNotFound = historyQuery.isSuccess && !event;

  return {
    error: historyQuery.isError
      ? 'Não foi possível carregar os detalhes do evento.'
      : eventWasNotFound
        ? 'O evento informado não foi encontrado.'
        : undefined,
    event,
    load: historyQuery.refetch,
    paymentSummary: event ? getEventPaymentSummary(event) : undefined,
    state: resolveViewState({
      hasError: historyQuery.isError || eventWasNotFound,
      isEmpty: false,
      isLoading: historyQuery.isLoading,
    }),
  };
}
