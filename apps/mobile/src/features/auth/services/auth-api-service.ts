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

/** Authentication gateway backed by the Laravel API. */
export class AuthApiService implements AuthGateway {
  constructor(private readonly client: ApiClient) {}

  async login(credentials: AuthCredentials) {
    const response = await this.client.request<LoginResponse, LoginRequest>(API_ENDPOINTS.auth.login, {
      authenticated: false,
      body: credentials,
      method: 'POST',
    });

    return {
      token: response.data.token,
      user: {
        id: String(response.data.user.id),
        name: response.data.user.name,
        email: response.data.user.email,
      },
    };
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
