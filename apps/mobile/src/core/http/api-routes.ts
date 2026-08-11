export const API_ENDPOINTS = {
  auth: {
    login: '/login',
    logout: '/logout',
    register: '/register',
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

/** Authentication API integration is enabled; remaining feature services stay explicitly mocked. */
export const API_INTEGRATION_ENABLED = true as const;
