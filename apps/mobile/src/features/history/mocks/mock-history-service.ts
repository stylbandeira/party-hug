import type { HistoryService } from '@/features/history/services/history-service';

export const mockHistoryService: HistoryService = {
  getEvents: async () => [
    {
      id: 'event-one-active',
      cardId: 'one-active-card',
      description: 'Consumo no Festival Party Hug',
      amountInCents: 8500,
      occurredAt: '2026-08-01T20:00:00.000Z',
    },
    {
      id: 'event-party-hug-festival',
      cardId: 'multiple-active-below-card',
      description: 'Consumo no Festival Party Hug',
      amountInCents: 18550,
      occurredAt: '2026-08-02T20:00:00.000Z',
    },
    {
      id: 'event-espaco-eventos',
      cardId: 'multiple-active-equal-card',
      description: 'Consumo no Espaço Eventos',
      amountInCents: 10000,
      occurredAt: '2026-08-03T20:00:00.000Z',
    },
    {
      id: 'event-clube-party-hug',
      cardId: 'multiple-active-above-card',
      description: 'Consumo no Clube Party Hug',
      amountInCents: 7200,
      occurredAt: '2026-08-04T20:00:00.000Z',
    },
    {
      id: 'event-arena-recife',
      cardId: 'below-credit-card',
      description: 'Consumo na Arena Recife',
      amountInCents: 7500,
      occurredAt: '2026-08-05T20:00:00.000Z',
    },
    {
      id: 'event-marco-zero',
      cardId: 'equal-credit-card',
      description: 'Consumo no Marco Zero',
      amountInCents: 12000,
      occurredAt: '2026-08-06T20:00:00.000Z',
    },
    {
      id: 'event-classic-hall',
      cardId: 'above-credit-card',
      description: 'Consumo no Classic Hall',
      amountInCents: 13550,
      occurredAt: '2026-08-07T20:00:00.000Z',
    },
    {
      id: 'event-encerrado',
      cardId: 'no-active-closed-card',
      description: 'Consumo em evento encerrado',
      amountInCents: 4000,
      occurredAt: '2026-07-31T20:00:00.000Z',
    },
  ],
};
