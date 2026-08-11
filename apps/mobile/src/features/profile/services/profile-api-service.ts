import type { ApiClient } from '@/core/http/api-client';
import type { MeResponse } from '@/core/http/api-contracts';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { ProfileService } from '@/features/profile/services/profile-service';

/** Profile gateway backed by the authenticated Laravel endpoint. */
export class ProfileApiService implements ProfileService {
  constructor(private readonly client: ApiClient) {}

  async getProfile() {
    const response = await this.client.request<MeResponse>(API_ENDPOINTS.me);
    const { user, user_type: userType, profile } = response.data;

    return {
      id: String(user.id),
      name: user.name,
      email: user.email,
      phone: profile.phone ?? user.phone ?? undefined,
      cpf: profile.cpf ?? user.cpf ?? undefined,
      status: user.status,
      userType,
    };
  }
}
