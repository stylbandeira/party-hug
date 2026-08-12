export const eventCardsApiRoute = (eventId: number | string, page = 1, search = "") => {
  const params = new URLSearchParams({ page: String(page) });
  if (search.trim()) params.set("search", search.trim());
  return `/api/events/${eventId}/cards?${params.toString()}`;
};

export const cardDetailsApiRoute = (cardId: number | string) => `/api/cards/${cardId}`;
export const cardTransactionsApiRoute = (cardId: number | string) => `/api/cards/${cardId}/transactions`;
