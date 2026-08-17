import type { OperationsResponse, OperationStatus } from "@/types/operations";

export type OperationsFilters = { page?: number; dateFrom?: string; dateTo?: string; eventId?: string; sellerId?: string; status?: OperationStatus | ""; search?: string };

export const operationsClient = {
  list(filters: OperationsFilters = {}) {
    const params = new URLSearchParams({ page: String(filters.page ?? 1), per_page: "15" });
    if (filters.dateFrom) params.set("date_from", filters.dateFrom);
    if (filters.dateTo) params.set("date_to", filters.dateTo);
    if (filters.eventId) params.set("event_id", filters.eventId);
    if (filters.sellerId) params.set("seller_id", filters.sellerId);
    if (filters.status) params.set("status", filters.status);
    if (filters.search) params.set("search", filters.search.trim());
    return request<OperationsResponse>(`/api/operations/orders?${params.toString()}`);
  },
};

async function request<T>(path: string): Promise<T> {
  const response = await fetch(path, { credentials: "same-origin", headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Operational API request failed: ${response.status}`);
  return response.json() as Promise<T>;
}
