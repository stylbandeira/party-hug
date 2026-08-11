import { createPersistentSessionService } from '@/app-support/auth/persistent-session-service';
import type { SessionService } from '@/app-support/auth/session-service';
import { runtimeConfig } from '@/app-support/config/runtime-config';
import { secureKeyValueStorage } from '@/core/storage/secure-key-value-storage';
import { createApiClient } from '@/core/http/api-client';
import { AuthApiService } from '@/features/auth/services/auth-api-service';
import type { AuthService } from '@/features/auth/services/auth-service';
import { createPersistentAuthService } from '@/features/auth/services/persistent-auth-service';
import { mockAuthService } from '@/features/auth/mocks/mock-auth-service';
import { mockHistoryService } from '@/features/history/mocks/mock-history-service';
import type { HistoryService } from '@/features/history/services/history-service';
import { mockCardService } from '@/features/home/mocks/mock-card-service';
import type { CardSelectionService } from '@/features/home/services/card-selection-service';
import type { CardService } from '@/features/home/services/card-service';
import { createPersistentCardSelectionService } from '@/features/home/services/persistent-card-selection-service';
import { mockProfileService } from '@/features/profile/mocks/mock-profile-service';
import type { ProfileService } from '@/features/profile/services/profile-service';

type Dependencies = {
  authService: AuthService;
  cardSelectionService: CardSelectionService;
  cardService: CardService;
  historyService: HistoryService;
  profileService: ProfileService;
  sessionService: SessionService;
};

const sessionService = createPersistentSessionService(secureKeyValueStorage);

function createAuthGateway() {
  if (runtimeConfig.dataSource === 'mock') return mockAuthService;
  if (!runtimeConfig.apiBaseUrl) throw new Error('Invariant violation: API URL is missing.');

  return new AuthApiService(createApiClient({
    baseUrl: runtimeConfig.apiBaseUrl,
    sessionService,
  }));
}

const authGateway = createAuthGateway();

export const dependencies: Dependencies = {
  authService: createPersistentAuthService(authGateway, sessionService),
  // Task 3.1 migrates authentication only; these feature gateways remain explicitly mocked.
  cardSelectionService: createPersistentCardSelectionService(secureKeyValueStorage),
  cardService: mockCardService,
  historyService: mockHistoryService,
  profileService: mockProfileService,
  sessionService,
};
