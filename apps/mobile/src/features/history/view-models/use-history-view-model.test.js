const { describe, expect, it } = require('@jest/globals');

const { mockHistoryService } = require('@/features/history/mocks/mock-history-service');
const { filterConsumptionEvents } = require('./use-history-view-model');

describe('filterConsumptionEvents', () => {
  it('searches by event, venue and item names ignoring case and accents', async () => {
    const events = await mockHistoryService.getEvents();

    expect(filterConsumptionEvents(events, 'JAZZ').map((event) => event.id)).toContain(
      'event-jazz-recife',
    );
    expect(filterConsumptionEvents(events, 'sitio trindade').map((event) => event.id)).toEqual([
      'event-forro',
    ]);
    expect(filterConsumptionEvents(events, 'acai com granola').map((event) => event.id)).toEqual([
      'event-beach-run',
    ]);
  });

  it('provides enough varied events for search and scrolling', async () => {
    const events = await mockHistoryService.getEvents();

    expect(events.length).toBeGreaterThanOrEqual(16);
    expect(new Set(events.map((event) => event.venueName)).size).toBeGreaterThanOrEqual(10);
    expect(new Set(events.map((event) => event.date.slice(0, 10))).size).toBe(events.length);
    expect(events.some((event) => event.status === 'open')).toBe(true);
    expect(events.some((event) => event.status === 'closed')).toBe(true);
    expect(events.some((event) => event.consumedAmount > event.creditAmount)).toBe(true);
    expect(events.some((event) => event.consumedAmount <= event.creditAmount)).toBe(true);
    expect(events.some((event) => event.items.length >= 3)).toBe(true);
  });
});
