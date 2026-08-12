export const eventCardsApiRoute = (eventId: number | string, page = 1) => `/api/events/${eventId}/cards?page=${page}`;
