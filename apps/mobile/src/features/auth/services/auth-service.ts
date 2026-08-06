import type { AuthCredentials, AuthSession, Registration } from '@/features/auth/models/auth';

export interface AuthGateway {
  login(credentials: AuthCredentials): Promise<AuthSession>;
  register(registration: Registration): Promise<AuthSession>;
}

export interface AuthService extends AuthGateway {
  logout(): Promise<void>;
  restoreSession(): Promise<AuthSession | undefined>;
}
