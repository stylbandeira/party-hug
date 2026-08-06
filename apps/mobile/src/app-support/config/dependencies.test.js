const { describe, expect, it } = require('@jest/globals');

const { dependencies } = require('./dependencies');

describe('mock service composition', () => {
  it('provides deterministic data without calling the API', async () => {
    const [cards, events, profile] = await Promise.all([
      dependencies.cardService.getCards(),
      dependencies.historyService.getEvents(),
      dependencies.profileService.getProfile(),
    ]);

    expect(cards).not.toHaveLength(0);
    expect(events).not.toHaveLength(0);
    expect(profile.email).toContain('@');
  });

  it('supports selecting a card through the service contract', async () => {
    await dependencies.cardService.selectCard('card-events');

    const cards = await dependencies.cardService.getCards();
    expect(cards.find((card) => card.id === 'card-events').selected).toBe(true);
  });
});
