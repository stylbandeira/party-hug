const { describe, expect, it, jest } = require('@jest/globals');

const { createPersistentAuthService } = require('./persistent-auth-service');
const {
  createPersistentSessionService,
} = require('@/app-support/auth/persistent-session-service');

const session = {
  token: 'persisted-token',
  user: {
    id: 'user-1',
    name: 'Pessoa',
    email: 'pessoa@partyhug.test',
    profile: 'seller',
  },
};

function createStorage(initialValue = null) {
  let value = initialValue;

  return {
    get: jest.fn(async () => value),
    remove: jest.fn(async () => {
      value = null;
    }),
    set: jest.fn(async (_key, nextValue) => {
      value = nextValue;
    }),
  };
}

function createGateway() {
  return {
    login: jest.fn(async () => session),
    register: jest.fn(async () => session),
    validateSession: jest.fn(async (storedSession) => storedSession),
    logout: jest.fn(async () => undefined),
  };
}

describe('createPersistentAuthService', () => {
  it('persists and restores a successful login', async () => {
    const storage = createStorage();
    const service = createPersistentAuthService(
      createGateway(),
      createPersistentSessionService(storage),
    );

    await service.login({ email: session.user.email, password: 'senha' });

    await expect(service.restoreSession()).resolves.toEqual(session);
    expect(storage.set).toHaveBeenCalledWith(expect.any(String), JSON.stringify(session));
  });

  it('removes the persisted session on logout', async () => {
    const storage = createStorage(JSON.stringify(session));
    const gateway = createGateway();
    const service = createPersistentAuthService(
      gateway,
      createPersistentSessionService(storage),
    );

    await service.logout();

    await expect(service.restoreSession()).resolves.toBeUndefined();
    expect(storage.remove).toHaveBeenCalled();
    expect(gateway.logout).toHaveBeenCalledTimes(1);
  });

  it('clears an expired or revoked session during restoration', async () => {
    const storage = createStorage(JSON.stringify(session));
    const gateway = createGateway();
    gateway.validateSession.mockRejectedValueOnce(new Error('Unauthorized'));
    const service = createPersistentAuthService(gateway, createPersistentSessionService(storage));

    await expect(service.restoreSession()).resolves.toBeUndefined();
    expect(storage.remove).toHaveBeenCalled();
  });

  it('discards invalid local session data', async () => {
    const storage = createStorage('{invalid-json');
    const service = createPersistentAuthService(
      createGateway(),
      createPersistentSessionService(storage),
    );

    await expect(service.restoreSession()).resolves.toBeUndefined();
    expect(storage.remove).toHaveBeenCalled();
  });
});
