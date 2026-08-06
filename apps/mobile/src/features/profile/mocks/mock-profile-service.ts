import {
  mockProfileScenarios,
  type MockProfileScenario,
} from '@/features/profile/mocks/mock-profile-fixtures';
import type { ProfileService } from '@/features/profile/services/profile-service';

export const DEFAULT_MOCK_PROFILE_DELAY_MS = 500;

function wait(delayMs: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, Math.max(delayMs, 0)));
}

export function createMockProfileService(
  scenario: MockProfileScenario = 'incomplete',
  delayMs = DEFAULT_MOCK_PROFILE_DELAY_MS,
): ProfileService {
  return {
    getProfile: async () => {
      await wait(delayMs);
      return { ...mockProfileScenarios[scenario] };
    },
  };
}

export const mockProfileService = createMockProfileService();
