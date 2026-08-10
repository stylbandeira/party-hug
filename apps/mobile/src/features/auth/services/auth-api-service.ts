import type { ApiClient } from '@/core/http/api-client';
import type {
  LoginRequest,
  LoginResponse,
  LogoutResponse,
  RegisterRequest,
  RegisterResponse,
} from '@/core/http/api-contracts';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { AuthCredentials, Registration } from '@/features/auth/models/auth';
import type { AuthGateway } from '@/features/auth/services/auth-service';

/** Prepared for future integration; intentionally not registered in dependencies.ts. */
export class AuthApiService implements AuthGateway {
  constructor(private readonly client: ApiClient) {}

  login(credentials: AuthCredentials) {
    return this.client.request<LoginResponse, LoginRequest>(API_ENDPOINTS.auth.login, {
      authenticated: false,
      body: credentials,
      method: 'POST',
    });
  }

  register(registration: Registration) {
    return this.client.request<RegisterResponse, RegisterRequest>(API_ENDPOINTS.auth.register, {
      authenticated: false,
      body: registration,
      method: 'POST',
    });
  }

  logout() {
    return this.client.request<LogoutResponse>(API_ENDPOINTS.auth.logout, { method: 'POST' });
  }
}
