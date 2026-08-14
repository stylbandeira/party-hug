const { describe, expect, it, jest } = require('@jest/globals');

const { clearSessionData } = require('./session-lifecycle');
const { createPersistentSessionService } = require('./persistent-session-service');
const { createPersistentAuthService } = require('@/features/auth/services/persistent-auth-service');
const {
  createPersistentCardSelectionService,
} = require('@/features/home/services/persistent-card-selection-service');

function createStorage() {
  const values = new Map();

  return {
    get: jest.fn(async (key) => values.get(key) ?? null),
    remove: jest.fn(async (key) => {
      values.delete(key);
    }),
    set: jest.fn(async (key, value) => {
      values.set(key, value);
    }),
  };
}

describe('authenticated session lifecycle', () => {
  it('persists login and card selection, then clears both on logout', async () => {
    const storage = createStorage();
    const session = {
      token: 'journey-token',
      user: { id: 'user-1', name: 'Pessoa', email: 'pessoa@partyhug.test', profile: 'client' },
    };
    const gateway = {
      login: jest.fn(async () => session),
      register: jest.fn(async () => session),
    };
    const authService = createPersistentAuthService(
      gateway,
      createPersistentSessionService(storage),
    );
    const selectionService = createPersistentCardSelectionService(storage);

    await authService.login({ email: session.user.email, password: 'senha' });
    await selectionService.select('multiple-active-equal-card');

    await expect(authService.restoreSession()).resolves.toEqual(session);
    await expect(selectionService.getSelectedCardId()).resolves.toBe(
      'multiple-active-equal-card',
    );

    await clearSessionData(authService, selectionService);

    await expect(authService.restoreSession()).resolves.toBeUndefined();
    await expect(selectionService.getSelectedCardId()).resolves.toBeUndefined();
  });
});
