const { afterEach, describe, expect, it, jest } = require('@jest/globals');

const originalFetch = global.fetch;

afterEach(() => {
  delete process.env.EXPO_PUBLIC_API_URL;
  global.fetch = originalFetch;
  jest.restoreAllMocks();
  jest.resetModules();
});

describe('HttpProfileService', () => {
  it('keeps the real profile endpoint prepared for API mode', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://mobile-api.partyhug.test/api';
    global.fetch = jest.fn().mockResolvedValue({
      json: jest.fn().mockResolvedValue({
        email: 'api@partyhug.test',
        id: 'api-user',
        name: 'API User',
      }),
      ok: true,
      status: 200,
    });

    const { HttpProfileService, PROFILE_ENDPOINT } = require('./http-profile-service');
    const service = new HttpProfileService();
    await service.getProfile();

    expect(PROFILE_ENDPOINT).toBe('/profile');
    expect(global.fetch).toHaveBeenCalledWith(
      'https://mobile-api.partyhug.test/api/profile',
      expect.any(Object),
    );
  });
});
