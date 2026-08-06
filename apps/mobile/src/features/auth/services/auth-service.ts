import type { AuthCredentials, AuthSession, Registration } from '@/features/auth/models/auth';

export interface AuthService {
  login(credentials: AuthCredentials): Promise<AuthSession>;
  register(registration: Registration): Promise<AuthSession>;
}
