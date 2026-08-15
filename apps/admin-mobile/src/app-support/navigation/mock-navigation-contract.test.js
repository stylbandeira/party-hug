const { describe, expect, it } = require('@jest/globals');

const { mockHistoryService } = require('@/features/history/mocks/mock-history-service');
const { mockCardScenarios } = require('@/features/home/mocks/mock-card-scenarios');

describe('mock navigation contract', () => {
  it('provides a details destination for every mocked consumption card', async () => {
    const events = await mockHistoryService.getEvents();
    const eventIds = new Set(events.map((event) => event.id));
    const cards = Object.values(mockCardScenarios).flat();

    expect(cards.length).toBeGreaterThan(0);
    expect(cards.filter((card) => !eventIds.has(card.eventId))).toEqual([]);
  });
});
