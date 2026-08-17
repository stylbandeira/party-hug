export const API_ENDPOINTS = {
  auth: {
    login: '/seller/login',
    logout: '/logout',
    register: '/register',
    session: '/me',
  },
  cards: {
    activate: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/active`,
    /** Pending backend endpoint for the authenticated client's cards. */
    listMine: '/me/cards',
    summary: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/summary`,
  },
  consumptionEvents: {
    detail: (eventId: string) => `/consumption-events/${encodeURIComponent(eventId)}`,
    list: '/consumption-events',
  },
  me: '/me',
  profile: '/profile',
  seller: {
    invitations: '/seller/invitations',
    invitation: (invitationId: string) => `/seller/invitations/${encodeURIComponent(invitationId)}`,
    establishments: '/seller/establishments',
    events: '/seller/events',
    products: (eventId: string) => `/seller/events/${encodeURIComponent(eventId)}/products`,
    orders: (eventId: string) => `/seller/events/${encodeURIComponent(eventId)}/orders`,
    sales: '/seller/orders',
    checkoutSessions: (orderId: string) => `/seller/orders/${encodeURIComponent(orderId)}/checkout-sessions`,
    checkoutSession: (sessionId: string) => `/seller/checkout-sessions/${encodeURIComponent(sessionId)}`,
    findCard: (eventId: string, code: string) => `/seller/cards/find?event_id=${encodeURIComponent(eventId)}&code=${encodeURIComponent(code)}`,
    charge: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/transactions`,
  },
} as const;

/** Authentication API integration is enabled; remaining feature services stay explicitly mocked. */
export const API_INTEGRATION_ENABLED = true as const;
