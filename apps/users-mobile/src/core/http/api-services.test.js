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
        profile: 'seller',
        token: 'token',
        token_type: 'Bearer',
        user: { id: 42, name: 'Pessoa', email: 'pessoa@partyhug.test' },
      },
    });
    const service = new AuthApiService(client);
    const credentials = { email: 'pessoa@partyhug.test', password: 'senha' };

    await expect(service.login(credentials)).resolves.toEqual({
      token: 'token',
      user: {
        id: '42',
        name: 'Pessoa',
        email: 'pessoa@partyhug.test',
        profile: 'seller',
      },
    });

    expect(client.request).toHaveBeenCalledWith(API_ENDPOINTS.auth.login, {
      authenticated: false,
      body: expect.objectContaining({ ...credentials, device_name: expect.any(String) }),
      method: 'POST',
    });
  });

  it('registers only client users and logs in after a successful registration', async () => {
    const loginResponse = {
      data: {
        profile: 'client',
        token: 'registered-token',
        token_type: 'Bearer',
        user: { id: 7, name: 'Cliente', email: 'cliente@partyhug.test' },
      },
    };
    const client = {
      request: jest.fn()
        .mockResolvedValueOnce({ data: loginResponse.data.user })
        .mockResolvedValueOnce(loginResponse),
    };
    const service = new AuthApiService(client);

    await expect(service.register({
      name: 'Cliente',
      email: 'cliente@partyhug.test',
      password: 'Password1!',
      passwordConfirmation: 'Password1!',
      cpf: '529.982.247-25',
      phone: '(81) 99999-9999',
    })).resolves.toEqual({
      token: 'registered-token',
      user: {
        id: '7',
        name: 'Cliente',
        email: 'cliente@partyhug.test',
        profile: 'client',
      },
    });

    expect(client.request).toHaveBeenNthCalledWith(1, API_ENDPOINTS.auth.register, {
      authenticated: false,
      body: {
        name: 'Cliente',
        email: 'cliente@partyhug.test',
        password: 'Password1!',
        password_confirmation: 'Password1!',
        user_type: 'client',
        cpf: '529.982.247-25',
        phone: '(81) 99999-9999',
      },
      method: 'POST',
    });
    expect(client.request).toHaveBeenNthCalledWith(2, API_ENDPOINTS.auth.login, {
      authenticated: false,
      body: expect.objectContaining({ email: 'cliente@partyhug.test', password: 'Password1!', device_name: expect.any(String) }),
      method: 'POST',
    });
  });

  it('uses centralized card routes and normalizes financial values', async () => {
    const card = {
      id: 1,
      event_id: 8,
      code: 'card-1',
      qr_code: 'qr-card-1',
      status: 'active',
      credit_balance: '0.00',
      amount_consumed: '190.00',
      amount_due: '100.00',
      event: { id: 8, name: 'Evento', venue_name: 'Local' },
      user: { name: 'Pessoa' },
    };
    const client = createClient({ data: [card] });
    const service = new CardApiService(client);

    await expect(service.getCards()).resolves.toEqual([{
      id: '1',
      customerName: 'Pessoa',
      eventId: '8',
      venueName: 'Local',
      eventName: 'Evento',
      creditLimit: 90,
      availableBalance: 0,
      consumedAmount: 190,
      amountToPay: 100,
      qrCodeValue: 'qr-card-1',
      status: 'active',
    }]);
    expect(client.request).toHaveBeenCalledWith(API_ENDPOINTS.cards.listMine);
  });

  it('uses centralized profile and history routes', async () => {
    const profileClient = createClient({
      data: {
        user: {
          id: 10,
          name: 'Cliente Party Hug',
          email: 'cliente@partyhug.test',
          phone: '81999991234',
          cpf: '52998224725',
          status: 'active',
        },
        user_type: 'client',
        profile: { cpf: '52998224725', phone: '81999991234' },
      },
    });
    const historyClient = createClient({ data: [] });

    await expect(new ProfileApiService(profileClient).getProfile()).resolves.toEqual({
      id: '10',
      name: 'Cliente Party Hug',
      email: 'cliente@partyhug.test',
      phone: '81999991234',
      cpf: '52998224725',
      status: 'active',
      userType: 'client',
    });
    await new HistoryApiService(historyClient).getEvents();

    expect(profileClient.request).toHaveBeenCalledWith(API_ENDPOINTS.profile);
    expect(historyClient.request).toHaveBeenCalledWith(API_ENDPOINTS.myPayments);
  });

  it('updates the client profile through the authenticated profile endpoint', async () => {
    const response = {
      data: {
        user: { id: 10, name: 'Nome atualizado', email: 'novo@partyhug.test', phone: null, cpf: '52998224725', cnpj: null, status: 'active' },
        user_type: 'client',
        profile: { cpf: '52998224725', phone: null },
      },
    };
    const client = createClient(response);
    const updates = { name: 'Nome atualizado', email: 'novo@partyhug.test', cpf: '52998224725' };

    await expect(new ProfileApiService(client).updateProfile(updates)).resolves.toEqual(expect.objectContaining({ name: 'Nome atualizado', email: 'novo@partyhug.test' }));
    expect(client.request).toHaveBeenCalledWith(API_ENDPOINTS.profile, { body: updates, method: 'PATCH' });
  });
});
