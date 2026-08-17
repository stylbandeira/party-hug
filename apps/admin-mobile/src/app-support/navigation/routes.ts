import type { Href } from 'expo-router';

export type HistoryDetailsParams = {
  eventId: string;
};

export const ROUTES = {
  history: '/history',
  home: '/home',
  login: '/login',
  profile: '/profile',
  historyDetails: ({ eventId }: HistoryDetailsParams): Href => ({
    pathname: '/history/[eventId]',
    params: { eventId },
  } as unknown as Href),
} as const;
