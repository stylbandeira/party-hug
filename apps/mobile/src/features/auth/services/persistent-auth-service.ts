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
    logout: () => sessionService.clear(),
    restoreSession: () => sessionService.getSession(),
  };
}
