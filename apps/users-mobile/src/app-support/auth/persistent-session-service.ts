import type { SessionService } from '@/app-support/auth/session-service';
import type { KeyValueStorage } from '@/core/storage/key-value-storage';
import type { AuthSession } from '@/features/auth/models/auth';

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
      typeof session.user.email === 'string' &&
      'profile' in session.user &&
      typeof session.user.profile === 'string'
    ) {
      return session as AuthSession;
    }
  } catch {
    // Invalid local data is removed by getSession.
  }

  return undefined;
}

export function createPersistentSessionService(storage: KeyValueStorage): SessionService {
  async function getSession() {
    const storedValue = await storage.get(SESSION_STORAGE_KEY);
    const session = parseSession(storedValue);

    if (storedValue && !session) await storage.remove(SESSION_STORAGE_KEY);

    return session;
  }

  return {
    clear: () => storage.remove(SESSION_STORAGE_KEY),
    async getAccessToken() {
      return (await getSession())?.token;
    },
    getSession,
    setSession: (session) => storage.set(SESSION_STORAGE_KEY, JSON.stringify(session)),
  };
}
