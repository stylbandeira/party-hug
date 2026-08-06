import { apiFetch } from '@/core/api/api-client';
import type { AuthCredentials, AuthSession, Registration } from '@/features/auth/models/auth';
import type { AuthGateway } from '@/features/auth/services/auth-service';

export class ApiAuthService implements AuthGateway {
  login(credentials: AuthCredentials) {
    return this.submit('/login', credentials);
  }

  register(registration: Registration) {
    return this.submit('/register', registration);
  }

  private submit(path: string, body: AuthCredentials | Registration) {
    return apiFetch<AuthSession>(path, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }
}
