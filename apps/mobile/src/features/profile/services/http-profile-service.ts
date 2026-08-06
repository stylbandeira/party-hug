import { apiFetch } from '@/core/api/api-client';
import type { UserProfile } from '@/features/profile/models/user-profile';
import type { ProfileService } from '@/features/profile/services/profile-service';

export class HttpProfileService implements ProfileService {
  getProfile() {
    return apiFetch<UserProfile>('/profile');
  }
}
