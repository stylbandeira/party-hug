import type { AuthSession } from '@/features/auth/models/auth';

export interface SessionService {
  clear(): Promise<void>;
  getAccessToken(): Promise<string | undefined>;
  getSession(): Promise<AuthSession | undefined>;
  setSession(session: AuthSession): Promise<void>;
}
