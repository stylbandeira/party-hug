import type { AuthCredentials, AuthSession, Registration } from '@/features/auth/models/auth';

export interface AuthGateway {
  login(credentials: AuthCredentials): Promise<AuthSession>;
  register(registration: Registration): Promise<AuthSession>;
  validateSession?(session: AuthSession): Promise<AuthSession>;
  logout?(): Promise<void>;
}

export interface AuthService extends AuthGateway {
  logout(): Promise<void>;
  restoreSession(): Promise<AuthSession | undefined>;
}
