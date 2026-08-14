import type { AuthSession } from '@/features/auth/models/auth';
import type { AuthGateway } from '@/features/auth/services/auth-service';

const session: AuthSession = {
  token: 'test-token',
  user: { id: '1', name: 'Vendedor Teste', email: 'seller@example.com', profile: 'seller' },
};

export const MOCK_AUTH_ERROR_EMAIL = 'erro@partyhug.test';

export const mockAuthService: AuthGateway = {
  login: async (credentials) => {
    if (credentials.email === MOCK_AUTH_ERROR_EMAIL) throw new Error('Mock authentication error.');
    return session;
  },
  register: async (registration) => {
    if (registration.email === MOCK_AUTH_ERROR_EMAIL) throw new Error('Mock authentication error.');
    return session;
  },
  validateSession: async (storedSession) => storedSession,
  logout: async () => undefined,
};
