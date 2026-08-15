import type { UpdateUserProfile, UserProfile } from '@/features/profile/models/user-profile';

export interface ProfileService {
  getProfile(): Promise<UserProfile>;
  updateProfile(profile: UpdateUserProfile): Promise<UserProfile>;
}
