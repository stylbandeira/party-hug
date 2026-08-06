import type { KeyValueStorage } from '@/core/storage/key-value-storage';
import type { AuthSession } from '@/features/auth/models/auth';
import type { AuthGateway, AuthService } from '@/features/auth/services/auth-service';

const SESSION_STORAGE_KEY = 'party-hug.auth-session';

function parseSession(value: string | null): AuthSession | undefined {
  if (!value) return undefined;

  try {
    const session: unknown = JSON.parse(value);

    if (
      typeof session === 'object' &&
      session !== null &&
      'token' in session &&
      typeof session.token === 'string' &&
      'user' in session &&
      typeof session.user === 'object' &&
      session.user !== null &&
      'id' in session.user &&
      typeof session.user.id === 'string' &&
      'name' in session.user &&
      typeof session.user.name === 'string' &&
      'email' in session.user &&
      typeof session.user.email === 'string'
    ) {
      return session as AuthSession;
    }
  } catch {
    // Invalid local data is treated as a signed-out session.
  }

  return undefined;
}

export function createPersistentAuthService(
  gateway: AuthGateway,
  storage: KeyValueStorage,
): AuthService {
  async function persist(session: AuthSession) {
    await storage.set(SESSION_STORAGE_KEY, JSON.stringify(session));
    return session;
  }

  return {
    login: async (credentials) => persist(await gateway.login(credentials)),
    register: async (registration) => persist(await gateway.register(registration)),
    logout: () => storage.remove(SESSION_STORAGE_KEY),
    async restoreSession() {
      const storedValue = await storage.get(SESSION_STORAGE_KEY);
      const session = parseSession(storedValue);

      if (storedValue && !session) await storage.remove(SESSION_STORAGE_KEY);

      return session;
    },
  };
}
