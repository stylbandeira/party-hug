import type { UserProfile } from '@/features/profile/models/user-profile';

export interface ProfileService {
  getProfile(): Promise<UserProfile>;
}
