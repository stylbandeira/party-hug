import {
  mockProfileScenarios,
  type MockProfileScenario,
} from '@/features/profile/mocks/mock-profile-fixtures';
import type { ProfileService } from '@/features/profile/services/profile-service';

export function createMockProfileService(
  scenario: MockProfileScenario = 'incomplete',
): ProfileService {
  return {
    getProfile: async () => ({ ...mockProfileScenarios[scenario] }),
  };
}

export const mockProfileService = createMockProfileService();
