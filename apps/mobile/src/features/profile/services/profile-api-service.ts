import type { ApiClient } from '@/core/http/api-client';
import type { MeResponse } from '@/core/http/api-contracts';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { ProfileService } from '@/features/profile/services/profile-service';

/** Prepared for future integration; intentionally not registered in dependencies.ts. */
export class ProfileApiService implements ProfileService {
  constructor(private readonly client: ApiClient) {}

  getProfile() {
    return this.client.request<MeResponse>(API_ENDPOINTS.me);
  }
}
