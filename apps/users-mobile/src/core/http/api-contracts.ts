import type { AuthCredentials } from '@/features/auth/models/auth';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';
import type { HomeSummary } from '@/features/home/models/home-summary';

export type LoginRequest = AuthCredentials & { device_name: string };
export type LoginResponse = {
  data: {
    profile: 'admin' | 'company' | 'seller' | 'client';
    token: string;
    token_type: 'Bearer';
    user: {
      id: number | string;
      name: string;
      email: string;
      cpf?: string | null;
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
export type MeResponse = {
  data: {
    user: {
      id: number | string;
      name: string;
      email: string;
      phone: string | null;
      cpf: string | null;
      cnpj: string | null;
      status: 'active' | 'inactive';
    };
    user_type: 'admin' | 'company' | 'seller' | 'client';
    profile: Record<string, string | null>;
  };
};
export type ProfileResponse = MeResponse;
export type UpdateProfileRequest = {
  name: string;
  email: string;
  cpf?: string | null;
  cnpj?: string | null;
  phone?: string | null;
};
export type UpdateProfileResponse = ProfileResponse;

export type CardsRequest = undefined;
export type ApiConsumptionCard = {
  id: number | string;
  event_id: number | string;
  code: string;
  qr_code: string;
  status: 'active' | 'blocked' | 'closed';
  credit_balance: string;
  amount_consumed: string;
  amount_due: string;
  event: {
    id: number | string;
    name: string;
    venue_name?: string;
  };
  user: { name: string };
};
export type CardsResponse = { data: ApiConsumptionCard[] };

export type ActivateCardRequest = { cardId: string };
export type ActivateCardResponse = undefined;

export type CardSummaryRequest = { cardId: string };
export type CardSummaryResponse = HomeSummary;

export type ConsumptionEventsRequest = undefined;
export type ConsumptionEventsResponse = ConsumptionEvent[];

export type ConsumptionEventRequest = { eventId: string };
export type ConsumptionEventResponse = ConsumptionEvent;
