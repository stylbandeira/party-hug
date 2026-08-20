const { describe, expect, it } = require('@jest/globals');

const { ROUTES } = require('./routes');

describe('route catalog', () => {
  it('builds typed seller catalog navigation parameters', () => {
    expect(ROUTES.sellerCatalog({ eventId: 'event-1' })).toEqual({
      pathname: '/catalog/[eventId]',
      params: { eventId: 'event-1' },
    });
  });

  it('keeps every static route in one catalog', () => {
    expect(ROUTES).toEqual(
      expect.objectContaining({
        home: '/',
        login: '/login',
        sellerEvents: '/events',
      }),
    );
  });
});
