export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    register: '/auth/register',
  },
  cards: {
    activate: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/active`,
    list: '/cards',
    summary: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/summary`,
  },
  consumptionEvents: {
    detail: (eventId: string) => `/consumption-events/${encodeURIComponent(eventId)}`,
    list: '/consumption-events',
  },
  me: '/me',
} as const;

/**
 * API implementations are prepared for a future backend contract validation.
 * Keep them out of the application composition root while this flag is false.
 */
export const API_INTEGRATION_ENABLED = false as const;
