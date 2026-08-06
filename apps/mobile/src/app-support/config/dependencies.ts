import { env } from '@/app-support/config/env';
import { secureKeyValueStorage } from '@/core/storage/secure-key-value-storage';
import type { AuthService } from '@/features/auth/services/auth-service';
import { ApiAuthService } from '@/features/auth/services/api-auth-service';
import { createPersistentAuthService } from '@/features/auth/services/persistent-auth-service';
import { mockAuthService } from '@/features/auth/mocks/mock-auth-service';
import { mockHistoryService } from '@/features/history/mocks/mock-history-service';
import type { HistoryService } from '@/features/history/services/history-service';
import { HttpHistoryService } from '@/features/history/services/http-history-service';
import { mockCardService } from '@/features/home/mocks/mock-card-service';
import type { CardSelectionService } from '@/features/home/services/card-selection-service';
import type { CardService } from '@/features/home/services/card-service';
import { HttpCardService } from '@/features/home/services/http-card-service';
import { createPersistentCardSelectionService } from '@/features/home/services/persistent-card-selection-service';
import { mockProfileService } from '@/features/profile/mocks/mock-profile-service';
import type { ProfileService } from '@/features/profile/services/profile-service';
import { HttpProfileService } from '@/features/profile/services/http-profile-service';

type Dependencies = {
  authService: AuthService;
  cardSelectionService: CardSelectionService;
  cardService: CardService;
  historyService: HistoryService;
  profileService: ProfileService;
};

const mockDependencies: Dependencies = {
  authService: createPersistentAuthService(mockAuthService, secureKeyValueStorage),
  cardSelectionService: createPersistentCardSelectionService(secureKeyValueStorage),
  cardService: mockCardService,
  historyService: mockHistoryService,
  profileService: mockProfileService,
};

const apiDependencies: Dependencies = {
  authService: createPersistentAuthService(new ApiAuthService(), secureKeyValueStorage),
  cardSelectionService: createPersistentCardSelectionService(secureKeyValueStorage),
  cardService: new HttpCardService(),
  historyService: new HttpHistoryService(),
  profileService: new HttpProfileService(),
};

export const dependencies =
  env.dataSource === 'api' ? apiDependencies : mockDependencies;
