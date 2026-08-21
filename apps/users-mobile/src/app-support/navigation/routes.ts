import type { Href } from 'expo-router';

export type HistoryDetailsParams = {
  eventId: string;
};

export const ROUTES = {
  history: '/history',
  home: '/home',
  login: '/login',
  profile: '/profile',
  tickets: '/tickets' as Href,
  paymentScanner: '/payment/scan' as Href,
  paymentConfirmation: ({ token }: { token: string }): Href => ({
    pathname: '/payment/confirm',
    params: { token },
  } as unknown as Href),
  historyDetails: ({ eventId }: HistoryDetailsParams): Href => ({
    pathname: '/history/[eventId]',
    params: { eventId },
  }),
} as const;
