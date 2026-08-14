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
        profile: response.data.profile,
      },
    };
  }

  async register(registration: Registration) {
    const body: RegisterRequest = {
      name: registration.name,
      email: registration.email,
      password: registration.password,
      password_confirmation: registration.passwordConfirmation,
      user_type: 'client',
      cpf: registration.cpf,
      ...(registration.phone ? { phone: registration.phone } : {}),
    };

    await this.client.request<RegisterResponse, RegisterRequest>(API_ENDPOINTS.auth.register, {
      authenticated: false,
      body,
      method: 'POST',
    });

    return this.login({ email: registration.email, password: registration.password });
  }

  logout() {
    return this.client.request<LogoutResponse>(API_ENDPOINTS.auth.logout, { method: 'POST' });
  }
}
