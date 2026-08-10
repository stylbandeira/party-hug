import type { ApiClient } from '@/core/http/api-client';
import { API_ROUTES } from '@/core/http/api-routes';
import type { UserProfile } from '@/features/profile/models/user-profile';
import type { ProfileService } from '@/features/profile/services/profile-service';

/** Prepared for future integration; intentionally not registered in dependencies.ts. */
export class ProfileApiService implements ProfileService {
  constructor(private readonly client: ApiClient) {}

  getProfile() {
    return this.client.request<UserProfile>(API_ROUTES.profile);
  }
}
