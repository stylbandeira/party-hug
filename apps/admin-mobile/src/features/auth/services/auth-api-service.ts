import type { ApiClient } from '@/core/http/api-client';
import type {
  LoginRequest,
  LoginResponse,
  LogoutResponse,
  RegisterRequest,
  RegisterResponse,
} from '@/core/http/api-contracts';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { AuthCredentials, AuthSession, Registration } from '@/features/auth/models/auth';
import type { AuthGateway } from '@/features/auth/services/auth-service';
import * as Device from 'expo-device';

/** Authentication gateway backed by the Laravel API. */
export class AuthApiService implements AuthGateway {
  constructor(private readonly client: ApiClient) {}

  async login(credentials: AuthCredentials) {
    const response = await this.client.request<LoginResponse, LoginRequest>(API_ENDPOINTS.auth.login, {
      authenticated: false,
      body: {
        ...credentials,
        device_name: [Device.brand, Device.modelName, Device.osName].filter(Boolean).join(' ') || 'Party Hug Seller',
      },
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
      user_type: 'seller',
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

  async validateSession(session: AuthSession) {
    const response = await this.client.request<{ data: { user_type: string; user: { id: number | string; name: string; email: string } } }>(API_ENDPOINTS.auth.session);
    if (response.data.user_type !== 'seller') throw new Error('The stored session is not a seller session.');
    return { ...session, user: { id: String(response.data.user.id), name: response.data.user.name, email: response.data.user.email, profile: 'seller' as const } };
  }
}
