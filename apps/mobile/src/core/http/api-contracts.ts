import type { AuthCredentials } from '@/features/auth/models/auth';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';
import type { HomeSummary } from '@/features/home/models/home-summary';
import type { UserProfile } from '@/features/profile/models/user-profile';

export type LoginRequest = AuthCredentials;
export type LoginResponse = {
  data: {
    profile: 'admin' | 'company' | 'client';
    token: string;
    token_type: 'Bearer';
    user: {
      id: number | string;
      name: string;
      email: string;
    };
  };
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  user_type: 'client';
  cpf: string;
  phone?: string;
};
export type RegisterResponse = {
  data: LoginResponse['data']['user'];
};

export type LogoutRequest = undefined;
export type LogoutResponse = undefined;

export type MeRequest = undefined;
export type MeResponse = UserProfile;

export type CardsRequest = undefined;
export type CardsResponse = ConsumptionCard[];

export type ActivateCardRequest = { cardId: string };
export type ActivateCardResponse = undefined;

export type CardSummaryRequest = { cardId: string };
export type CardSummaryResponse = HomeSummary;

export type ConsumptionEventsRequest = undefined;
export type ConsumptionEventsResponse = ConsumptionEvent[];

export type ConsumptionEventRequest = { eventId: string };
export type ConsumptionEventResponse = ConsumptionEvent;
