export const API_ENDPOINTS = {
  auth: {
    login: '/login',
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
  checkout: {
    detail: (token: string) => `/checkout-sessions/${encodeURIComponent(token)}`,
    authorize: (token: string) => `/checkout-sessions/${encodeURIComponent(token)}/authorize`,
  },
  me: '/me',
  myPayments: '/me/payments',
  tickets: {
    mine: '/me/tickets',
    events: (search: string) => `/public/events?search=${encodeURIComponent(search)}`,
    buy: (eventId: string) => `/public/events/${encodeURIComponent(eventId)}/tickets`,
  },
  profile: '/profile',
  seller: {
    invitations: '/seller/invitations',
    invitation: (invitationId: string) => `/seller/invitations/${encodeURIComponent(invitationId)}`,
    establishments: '/seller/establishments',
    events: '/seller/events',
    products: (eventId: string) => `/seller/events/${encodeURIComponent(eventId)}/products`,
    orders: (eventId: string) => `/seller/events/${encodeURIComponent(eventId)}/orders`,
    checkoutSessions: (orderId: string) => `/seller/orders/${encodeURIComponent(orderId)}/checkout-sessions`,
    checkoutSession: (sessionId: string) => `/seller/checkout-sessions/${encodeURIComponent(sessionId)}`,
    findCard: (eventId: string, code: string) => `/seller/cards/find?event_id=${encodeURIComponent(eventId)}&code=${encodeURIComponent(code)}`,
    charge: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/transactions`,
  },
} as const;

/** Authentication API integration is enabled; remaining feature services stay explicitly mocked. */
export const API_INTEGRATION_ENABLED = true as const;
