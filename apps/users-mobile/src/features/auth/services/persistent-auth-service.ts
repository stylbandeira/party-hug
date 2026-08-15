import type { SessionService } from '@/app-support/auth/session-service';
import type { AuthGateway, AuthService } from '@/features/auth/services/auth-service';

export function createPersistentAuthService(
  gateway: AuthGateway,
  sessionService: SessionService,
): AuthService {
  async function persist(session: Awaited<ReturnType<AuthGateway['login']>>) {
    await sessionService.setSession(session);
    return session;
  }

  return {
    login: async (credentials) => persist(await gateway.login(credentials)),
    register: async (registration) => persist(await gateway.register(registration)),
    async logout() {
      try { await gateway.logout?.(); } finally { await sessionService.clear(); }
    },
    async restoreSession() {
      const session = await sessionService.getSession();
      if (!session) return undefined;
      try {
        return gateway.validateSession ? await gateway.validateSession(session) : session;
      } catch {
        await sessionService.clear();
        return undefined;
      }
    },
  };
}
