import { cardDetailsApiRoute, cardTransactionsApiRoute, eventCardsApiRoute } from "../../routes/consumption-card-routes";
import type { ConsumptionCardDetailsResponse, ConsumptionCardListResponse, ConsumptionTransactionListResponse } from "../../types/consumption-card";

export class ConsumptionCardApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export const consumptionCardClient = {
  listByEvent: (eventId: number | string, page = 1, search = "") => request<ConsumptionCardListResponse>(eventCardsApiRoute(eventId, page, search)),
  show: (cardId: number | string) => request<ConsumptionCardDetailsResponse>(cardDetailsApiRoute(cardId)),
  listTransactions: (cardId: number | string) => request<ConsumptionTransactionListResponse>(cardTransactionsApiRoute(cardId)),
};

async function request<T>(path: string): Promise<T> {
  const response = await fetch(path, { method: "GET", credentials: "same-origin", headers: { Accept: "application/json" } });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ConsumptionCardApiError(response.status, payload?.message ?? "Não foi possível carregar os cartões.");
  }

  return payload as T;
}
