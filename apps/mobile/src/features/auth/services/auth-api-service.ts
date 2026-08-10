import type { ApiClient } from '@/core/http/api-client';
import { API_ROUTES } from '@/core/http/api-routes';
import type { AuthCredentials, AuthSession, Registration } from '@/features/auth/models/auth';
import type { AuthGateway } from '@/features/auth/services/auth-service';

/** Prepared for future integration; intentionally not registered in dependencies.ts. */
export class AuthApiService implements AuthGateway {
  constructor(private readonly client: ApiClient) {}

  login(credentials: AuthCredentials) {
    return this.client.request<AuthSession, AuthCredentials>(API_ROUTES.auth.login, {
      authenticated: false,
      body: credentials,
      method: 'POST',
    });
  }

  register(registration: Registration) {
    return this.client.request<AuthSession, Registration>(API_ROUTES.auth.register, {
      authenticated: false,
      body: registration,
      method: 'POST',
    });
  }
}
