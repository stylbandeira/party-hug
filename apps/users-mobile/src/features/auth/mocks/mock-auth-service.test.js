const { describe, expect, it } = require('@jest/globals');

const { MOCK_AUTH_ERROR_EMAIL, mockAuthService } = require('./mock-auth-service');

describe('mockAuthService', () => {
  it('returns a session for a successful login', async () => {
    await expect(
      mockAuthService.login({ email: 'pessoa@partyhug.test', password: 'senha' }),
    ).resolves.toEqual(expect.objectContaining({ token: expect.any(String), user: expect.any(Object) }));
  });

  it('rejects the documented mock error credentials', async () => {
    await expect(
      mockAuthService.login({ email: MOCK_AUTH_ERROR_EMAIL, password: 'senha' }),
    ).rejects.toThrow('Mock authentication error.');
  });
});
