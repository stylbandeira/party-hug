import type { AuthService } from '@/features/auth/services/auth-service';
import { mockAuthService } from '@/features/auth/mocks/mock-auth-service';
import { mockHistoryService } from '@/features/history/mocks/mock-history-service';
import type { HistoryService } from '@/features/history/services/history-service';
import { mockCardService } from '@/features/home/mocks/mock-card-service';
import type { CardService } from '@/features/home/services/card-service';
import { mockProfileService } from '@/features/profile/mocks/mock-profile-service';
import type { ProfileService } from '@/features/profile/services/profile-service';

type Dependencies = {
  authService: AuthService;
  cardService: CardService;
  historyService: HistoryService;
  profileService: ProfileService;
};

export const dependencies: Dependencies = {
  // HTTP implementations stay opt-in; local development uses deterministic mocks.
  authService: mockAuthService,
  cardService: mockCardService,
  historyService: mockHistoryService,
  profileService: mockProfileService,
};
