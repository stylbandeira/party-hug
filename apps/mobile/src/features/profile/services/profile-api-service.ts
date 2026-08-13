import type { ApiClient } from '@/core/http/api-client';
import type { ProfileResponse, UpdateProfileRequest, UpdateProfileResponse } from '@/core/http/api-contracts';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { ProfileService } from '@/features/profile/services/profile-service';

/** Profile gateway backed by the authenticated Laravel endpoint. */
export class ProfileApiService implements ProfileService {
  constructor(private readonly client: ApiClient) {}

  async getProfile() {
    const response = await this.client.request<ProfileResponse>(API_ENDPOINTS.profile);
    return this.toModel(response);
  }

  async updateProfile(profile: UpdateProfileRequest) {
    const response = await this.client.request<UpdateProfileResponse, UpdateProfileRequest>(API_ENDPOINTS.profile, {
      body: profile,
      method: 'PATCH',
    });
    return this.toModel(response);
  }

  private toModel(response: ProfileResponse) {
    const { user, user_type: userType, profile } = response.data;

    return {
      id: String(user.id),
      name: user.name,
      email: user.email,
      phone: profile.phone ?? user.phone ?? undefined,
      cpf: profile.cpf ?? user.cpf ?? undefined,
      ...((profile.cnpj ?? user.cnpj) ? { cnpj: profile.cnpj ?? user.cnpj ?? undefined } : {}),
      status: user.status,
      userType,
    };
  }
}
