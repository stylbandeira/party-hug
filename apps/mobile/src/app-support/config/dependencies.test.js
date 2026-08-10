const { describe, expect, it, jest } = require('@jest/globals');

const { dependencies } = require('./dependencies');

describe('mock service composition', () => {
  it('provides deterministic data without calling the API', async () => {
    const fetchImplementation = jest.fn(() => {
      throw new Error('HTTP must remain inactive in mock mode.');
    });
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchImplementation;

    const [cards, events, profile] = await Promise.all([
      dependencies.cardService.getCards(),
      dependencies.historyService.getEvents(),
      dependencies.profileService.getProfile(),
    ]);

    expect(cards).not.toHaveLength(0);
    expect(events).not.toHaveLength(0);
    expect(profile.email).toContain('@');
    expect(fetchImplementation).not.toHaveBeenCalled();

    globalThis.fetch = originalFetch;
  });

  it('supports selecting a card through the service contract', async () => {
    await expect(
      dependencies.cardService.selectCard('multiple-active-equal-card'),
    ).resolves.toBeUndefined();
  });
});
