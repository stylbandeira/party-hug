export const EVENT_API_ROUTES = {
  create: "/api/events",
  list: "/api/events",
} as const;

export const eventDetailsApiRoute = (eventId: number | string) => `/api/events/${eventId}`;
