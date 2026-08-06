import { apiFetch } from '@/core/api/api-client';
import type { UserProfile } from '@/features/profile/models/user-profile';
import type { ProfileService } from '@/features/profile/services/profile-service';

export const PROFILE_ENDPOINT = '/profile';

export class HttpProfileService implements ProfileService {
  getProfile() {
    return apiFetch<UserProfile>(PROFILE_ENDPOINT);
  }
}
