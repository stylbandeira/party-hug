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
import { HistoryApiService } from '@/features/history/services/history-api-service';
import { mockCardService } from '@/features/home/mocks/mock-card-service';
import type { CardSelectionService } from '@/features/home/services/card-selection-service';
import type { CardService } from '@/features/home/services/card-service';
import { CardApiService } from '@/features/home/services/card-api-service';
import { createPersistentCardSelectionService } from '@/features/home/services/persistent-card-selection-service';
import { mockProfileService } from '@/features/profile/mocks/mock-profile-service';
import { ProfileApiService } from '@/features/profile/services/profile-api-service';
import type { ProfileService } from '@/features/profile/services/profile-service';
import { SellerApiService } from '@/features/seller/services/seller-api-service';
import type { SellerService } from '@/features/seller/services/seller-service';
import { mockSellerService } from '@/features/seller/mocks/mock-seller-service';
import { CheckoutApiService } from '@/features/payment/services/checkout-api-service';
import type { CheckoutService } from '@/features/payment/services/checkout-service';
import { mockCheckoutService } from '@/features/payment/mocks/mock-checkout-service';
import { TicketService } from '@/features/tickets/services/ticket-service';

type Dependencies = {
  authService: AuthService;
  cardSelectionService: CardSelectionService;
  cardService: CardService;
  checkoutService: CheckoutService;
  historyService: HistoryService;
  profileService: ProfileService;
  sessionService: SessionService;
  sellerService?: SellerService;
  ticketService?: TicketService;
};

const sessionService = createPersistentSessionService(secureKeyValueStorage);

function createApiDependencies() {
  if (runtimeConfig.dataSource === 'mock') return undefined;
  if (!runtimeConfig.apiBaseUrl) throw new Error('Invariant violation: API URL is missing.');

  const client = createApiClient({
    baseUrl: runtimeConfig.apiBaseUrl,
    sessionService,
  });

  return {
    authService: new AuthApiService(client),
    cardService: new CardApiService(client),
    checkoutService: new CheckoutApiService(client),
    historyService: new HistoryApiService(client),
    profileService: new ProfileApiService(client),
    sellerService: new SellerApiService(client),
    ticketService: new TicketService(client),
  };
}

const apiDependencies = createApiDependencies();
const authGateway = apiDependencies?.authService ?? mockAuthService;

export const dependencies: Dependencies = {
  authService: createPersistentAuthService(authGateway, sessionService),
  cardSelectionService: createPersistentCardSelectionService(secureKeyValueStorage),
  cardService: apiDependencies?.cardService ?? mockCardService,
  checkoutService: apiDependencies?.checkoutService ?? mockCheckoutService,
  historyService: apiDependencies?.historyService ?? mockHistoryService,
  profileService: apiDependencies?.profileService ?? mockProfileService,
  sessionService,
  sellerService: apiDependencies?.sellerService ?? mockSellerService,
  ticketService: apiDependencies?.ticketService,
};
