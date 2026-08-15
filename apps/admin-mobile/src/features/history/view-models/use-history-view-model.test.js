const { describe, expect, it } = require('@jest/globals');

const { mockHistoryService } = require('@/features/history/mocks/mock-history-service');
const {
  filterConsumptionEvents,
  groupConsumptionEventsByDate,
  sortConsumptionEvents,
} = require('./use-history-view-model');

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

  it('ignores extra spaces and restores every event when the search is cleared', async () => {
    const events = await mockHistoryService.getEvents();

    expect(filterConsumptionEvents(events, '  acai    com   granola  ').map((event) => event.id)).toEqual([
      'event-beach-run',
    ]);
    expect(filterConsumptionEvents(events, '')).toEqual(events);
    expect(filterConsumptionEvents(events, '    ')).toEqual(events);
  });

  it('searches by numeric, ISO and written dates', async () => {
    const events = await mockHistoryService.getEvents();

    expect(filterConsumptionEvents(events, '07/08/2026').map((event) => event.id)).toEqual([
      'event-classic-hall',
    ]);
    expect(filterConsumptionEvents(events, '2026-04-26').map((event) => event.id)).toEqual([
      'event-beach-run',
    ]);
    expect(filterConsumptionEvents(events, '25 de julho de 2026').map((event) => event.id)).toEqual([
      'event-jazz-recife',
    ]);
  });

  it('orders the newest events first and groups events from the same date', async () => {
    const events = await mockHistoryService.getEvents();
    const sameDateEvent = { ...events[0], id: 'same-date-event' };
    const sortedEvents = sortConsumptionEvents([...events, sameDateEvent]);
    const groups = groupConsumptionEventsByDate([...events, sameDateEvent]);

    expect(sortedEvents[0].date).toBe('2026-08-07T20:00:00.000Z');
    expect(groups[0].date).toBe('2026-08-07');
    expect(groups.find((group) => group.date === '2026-08-01').events).toHaveLength(2);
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
