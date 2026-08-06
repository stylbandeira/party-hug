import type { HistoryService } from '@/features/history/services/history-service';

export const mockHistoryService: HistoryService = {
  getEvents: async () => [
    {
      id: 'event-1',
      cardId: 'card-main',
      description: 'Ingresso para o evento',
      amountInCents: 4500,
      occurredAt: '2026-08-01T20:00:00.000Z',
    },
  ],
};
