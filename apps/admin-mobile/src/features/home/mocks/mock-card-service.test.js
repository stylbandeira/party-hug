const { afterEach, describe, expect, it, jest } = require('@jest/globals');

const { mockCardScenarios } = require('./mock-card-scenarios');
const { createMockCardService } = require('./mock-card-service');
const { mockHistoryService } = require('@/features/history/mocks/mock-history-service');

afterEach(() => {
  jest.useRealTimers();
});

describe('mock card scenarios', () => {
  it.each([
    ['one-active', 1],
    ['multiple-active', 3],
    ['no-active', 0],
  ])('provides the expected active cards for %s', async (scenario, activeCount) => {
    const cards = await createMockCardService({ delayMs: 0, scenario }).getCards();
    expect(cards.filter((card) => card.status === 'active')).toHaveLength(activeCount);
  });

  it.each([
    ['below-credit', 0],
    ['equal-credit', 0],
    ['above-credit', 35.5],
  ])('calculates amount to pay for %s', async (scenario, expectedAmount) => {
    const [card] = await createMockCardService({ delayMs: 0, scenario }).getCards();
    expect(card.amountToPay).toBe(expectedAmount);
  });

  it('uses globally unique card identifiers', () => {
    const ids = Object.values(mockCardScenarios).flatMap((cards) =>
      cards.map((card) => card.id),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('links every mocked card to an existing mocked history event', async () => {
    const eventIds = new Set((await mockHistoryService.getEvents()).map((event) => event.id));
    const cards = Object.values(mockCardScenarios).flat();

    expect(cards.every((card) => eventIds.has(card.eventId))).toBe(true);
  });

  it('selects an existing card and rejects an unknown card', async () => {
    const service = createMockCardService({ delayMs: 0, scenario: 'multiple-active' });

    await expect(service.selectCard('multiple-active-equal-card')).resolves.toBeUndefined();
    await expect(service.selectCard('unknown-card')).rejects.toThrow(
      'Consumption card not found.',
    );
  });

  it('simulates the configured network delay', async () => {
    jest.useFakeTimers();
    const request = createMockCardService({ delayMs: 500, scenario: 'one-active' }).getCards();
    let completed = false;
    request.then(() => {
      completed = true;
    });

    await jest.advanceTimersByTimeAsync(499);
    expect(completed).toBe(false);

    await jest.advanceTimersByTimeAsync(1);
    await expect(request).resolves.toHaveLength(1);
  });
});
