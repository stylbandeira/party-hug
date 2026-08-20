import { EVENT_API_ROUTES, eventDetailsApiRoute, eventHistoryApiRoute, eventSalesSummaryApiRoute, eventSummaryApiRoute, eventTicketSummaryApiRoute } from "../../routes/event-routes";
import type { CreateEventRequest, EventHistoryListResponse, EventResponse, EventStatus, EventSummaryResponse, ProductSalesSummaryResponse, TicketSalesSummaryResponse } from "../../types/event";

export class EventApiError extends Error {
  constructor(public readonly status: number, message: string, public readonly errors?: Record<string, string[]>) {
    super(message);
  }
}

export const eventClient = {
  list: () => request<EventResponse[]>(EVENT_API_ROUTES.list, { method: "GET" }),
  history: (filters: { page?: number; name?: string; dateFrom?: string; dateTo?: string; status?: EventStatus | "" } = {}) => {
    const params = new URLSearchParams({ page: String(filters.page ?? 1), per_page: "15" });
    if (filters.name) params.set("name", filters.name.trim());
    if (filters.dateFrom) params.set("date_from", filters.dateFrom);
    if (filters.dateTo) params.set("date_to", filters.dateTo);
    if (filters.status) params.set("status", filters.status);
    return request<EventHistoryListResponse>(eventHistoryApiRoute(params), { method: "GET" });
  },
  show: (eventId: number | string) => request<EventResponse>(eventDetailsApiRoute(eventId), { method: "GET" }),
  summary: (eventId: number | string) => request<EventSummaryResponse>(eventSummaryApiRoute(eventId), { method: "GET" }),
  salesSummary: (eventId: number | string) => request<ProductSalesSummaryResponse[]>(eventSalesSummaryApiRoute(eventId), { method: "GET" }),
  ticketSummary: (eventId: number | string) => request<TicketSalesSummaryResponse[]>(eventTicketSummaryApiRoute(eventId), { method: "GET" }),
  delete: (eventId: number | string) => request<void>(eventDetailsApiRoute(eventId), { method: "DELETE" }),
  publish: (eventId: number | string) => request<EventResponse>(`/api/events/${eventId}/publish`, { method: "POST" }),
  create: (data: CreateEventRequest) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) formData.append(key, value);
    });

    return request<EventResponse>(EVENT_API_ROUTES.create, { method: "POST", body: formData });
  },
};

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: { Accept: "application/json", ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }), ...init.headers },
  });
  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new EventApiError(response.status, payload?.message ?? "Não foi possível concluir a solicitação.", payload?.errors);
  }
  return payload as T;
}
