import type { Href } from 'expo-router';

export type HistoryDetailsParams = {
  eventId: string;
};

export const ROUTES = {
  home: '/',
  login: '/login',
  sellerEvents: '/events',
  historyDetails: ({ eventId }: HistoryDetailsParams): Href => ({ pathname: '/history/[eventId]', params: { eventId } } as unknown as Href),
  sellerCatalog: ({ eventId }: HistoryDetailsParams): Href => ({
    pathname: '/catalog/[eventId]',
    params: { eventId },
  } as unknown as Href),
} as const;
