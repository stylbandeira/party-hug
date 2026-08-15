const { describe, expect, it } = require('@jest/globals');

const { ROUTES } = require('./routes');

describe('route catalog', () => {
  it('builds typed history details navigation parameters', () => {
    expect(ROUTES.historyDetails({ eventId: 'event-1' })).toEqual({
      pathname: '/history/[eventId]',
      params: { eventId: 'event-1' },
    });
  });

  it('keeps every static route in one catalog', () => {
    expect(ROUTES).toEqual(
      expect.objectContaining({
        history: '/history',
        home: '/home',
        login: '/login',
        profile: '/profile',
      }),
    );
  });
});
