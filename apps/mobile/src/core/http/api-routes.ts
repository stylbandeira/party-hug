export const API_ROUTES = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
  },
  cards: {
    list: '/cards',
    select: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/select`,
  },
  history: '/history',
  profile: '/profile',
} as const;

/**
 * API implementations are prepared for a future backend contract validation.
 * Keep them out of the application composition root while this flag is false.
 */
export const API_INTEGRATION_ENABLED = false as const;
