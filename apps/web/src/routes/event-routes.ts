export const EVENT_API_ROUTES = {
  create: "/api/events",
  list: "/api/events",
  history: "/api/events/history",
} as const;

export const eventHistoryApiRoute = (params: URLSearchParams) => `${EVENT_API_ROUTES.history}?${params.toString()}`;

export const eventDetailsApiRoute = (eventId: number | string) => `/api/events/${eventId}`;
export const eventSummaryApiRoute = (eventId: number | string) => `/api/events/${eventId}/summary`;
export const eventSalesSummaryApiRoute = (eventId: number | string) => `/api/events/${eventId}/sales-summary`;
export const eventTicketSummaryApiRoute = (eventId: number | string) => `/api/events/${eventId}/ticket-summary`;
