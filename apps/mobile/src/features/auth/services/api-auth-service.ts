import { apiFetch } from '@/core/api/api-client';
import type { AuthCredentials, AuthSession, Registration } from '@/features/auth/models/auth';
import type { AuthService } from '@/features/auth/services/auth-service';

class ApiAuthService implements AuthService {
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

export const authService: AuthService = new ApiAuthService();
