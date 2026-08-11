const { describe, expect, it, jest } = require('@jest/globals');

const { API_ENDPOINTS, API_INTEGRATION_ENABLED } = require('./api-routes');
const { AuthApiService } = require('@/features/auth/services/auth-api-service');
const { HistoryApiService } = require('@/features/history/services/history-api-service');
const { CardApiService } = require('@/features/home/services/card-api-service');
const { ProfileApiService } = require('@/features/profile/services/profile-api-service');

function createClient(result) {
  return { request: jest.fn(async () => result) };
}

describe('API services', () => {
  it('enables API integration explicitly', () => {
    expect(API_INTEGRATION_ENABLED).toBe(true);
  });

  it('uses centralized public authentication routes', async () => {
    const client = createClient({
      data: {
        profile: 'client',
        token: 'token',
        token_type: 'Bearer',
        user: { id: 42, name: 'Pessoa', email: 'pessoa@partyhug.test' },
      },
    });
    const service = new AuthApiService(client);
    const credentials = { email: 'pessoa@partyhug.test', password: 'senha' };

    await expect(service.login(credentials)).resolves.toEqual({
      token: 'token',
      user: { id: '42', name: 'Pessoa', email: 'pessoa@partyhug.test' },
    });

    expect(client.request).toHaveBeenCalledWith(API_ENDPOINTS.auth.login, {
      authenticated: false,
      body: credentials,
      method: 'POST',
    });
  });

  it('uses centralized card routes and normalizes financial values', async () => {
    const card = {
      id: 'card-1',
      customerName: 'Pessoa',
      eventId: 'event-1',
      venueName: 'Local',
      creditLimit: 90,
      consumedAmount: 190,
      amountToPay: 0,
      qrCodeValue: 'card-1',
      status: 'active',
    };
    const client = createClient([card]);
    const service = new CardApiService(client);

    await expect(service.getCards()).resolves.toEqual([{ ...card, amountToPay: 100 }]);
    expect(client.request).toHaveBeenCalledWith(API_ENDPOINTS.cards.list);
  });

  it('uses centralized profile and history routes', async () => {
    const profileClient = createClient({ id: 'profile-1' });
    const historyClient = createClient([]);

    await new ProfileApiService(profileClient).getProfile();
    await new HistoryApiService(historyClient).getEvents();

    expect(profileClient.request).toHaveBeenCalledWith(API_ENDPOINTS.me);
    expect(historyClient.request).toHaveBeenCalledWith(API_ENDPOINTS.consumptionEvents.list);
  });
});
