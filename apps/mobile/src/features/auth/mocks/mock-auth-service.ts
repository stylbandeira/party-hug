import type { AuthSession } from '@/features/auth/models/auth';
import type { AuthService } from '@/features/auth/services/auth-service';

const session: AuthSession = {
  token: 'test-token',
  user: { id: '1', name: 'Test User', email: 'test@example.com' },
};

export const mockAuthService: AuthService = {
  login: async () => session,
  register: async () => session,
};
