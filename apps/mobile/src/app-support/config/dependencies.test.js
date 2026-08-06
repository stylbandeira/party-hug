const { afterEach, describe, expect, it, jest } = require('@jest/globals');

const { dependencies } = require('./dependencies');

const originalDataSource = process.env.EXPO_PUBLIC_DATA_SOURCE;

afterEach(() => {
  if (originalDataSource === undefined) {
    delete process.env.EXPO_PUBLIC_DATA_SOURCE;
  } else {
    process.env.EXPO_PUBLIC_DATA_SOURCE = originalDataSource;
  }
  jest.resetModules();
});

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

  it('selects the prepared HTTP services only when api is explicitly configured', () => {
    process.env.EXPO_PUBLIC_DATA_SOURCE = 'api';
    jest.resetModules();

    const apiDependencies = require('./dependencies').dependencies;
    const { HttpCardService } = require('@/features/home/services/http-card-service');
    const { HttpHistoryService } = require('@/features/history/services/http-history-service');
    const { HttpProfileService } = require('@/features/profile/services/http-profile-service');

    expect(apiDependencies.authService).toEqual(
      expect.objectContaining({
        login: expect.any(Function),
        logout: expect.any(Function),
        restoreSession: expect.any(Function),
      }),
    );
    expect(apiDependencies.cardService).toBeInstanceOf(HttpCardService);
    expect(apiDependencies.historyService).toBeInstanceOf(HttpHistoryService);
    expect(apiDependencies.profileService).toBeInstanceOf(HttpProfileService);
  });
});
