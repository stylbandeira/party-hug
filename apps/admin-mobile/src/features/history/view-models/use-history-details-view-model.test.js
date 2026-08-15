const { describe, expect, it } = require('@jest/globals');

const { mockHistoryService } = require('@/features/history/mocks/mock-history-service');
const {
  findConsumptionEvent,
  getEventPaymentSummary,
} = require('./use-history-details-view-model');

describe('history details view model', () => {
  it('finds an event from the navigation identifier', async () => {
    const events = await mockHistoryService.getEvents();

    expect(findConsumptionEvent(events, 'event-classic-hall')?.eventName).toBe('Party Hug Live');
    expect(findConsumptionEvent(events, 'unknown-event')).toBeUndefined();
  });

  it('shows a zero excess when consumption does not exceed credit', async () => {
    const events = await mockHistoryService.getEvents();
    const event = findConsumptionEvent(events, 'event-one-active');

    expect(getEventPaymentSummary(event)).toEqual({ label: 'Excedente', amount: 0 });
  });

  it('shows the paid amount for closed events', async () => {
    const events = await mockHistoryService.getEvents();
    const event = findConsumptionEvent(events, 'event-jazz-recife');

    expect(getEventPaymentSummary(event)).toEqual({ label: 'Pago', amount: 96 });
  });
});
