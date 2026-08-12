import { EVENT_API_ROUTES, eventDetailsApiRoute } from "../../routes/event-routes";
import type { CreateEventRequest, EventResponse } from "../../types/event";

export class EventApiError extends Error {
  constructor(public readonly status: number, message: string, public readonly errors?: Record<string, string[]>) {
    super(message);
  }
}

export const eventClient = {
  list: () => request<EventResponse[]>(EVENT_API_ROUTES.list, { method: "GET" }),
  show: (eventId: number | string) => request<EventResponse>(eventDetailsApiRoute(eventId), { method: "GET" }),
  delete: (eventId: number | string) => request<void>(eventDetailsApiRoute(eventId), { method: "DELETE" }),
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
