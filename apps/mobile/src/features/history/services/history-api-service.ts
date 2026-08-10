import type { ApiClient } from '@/core/http/api-client';
import type {
  ConsumptionEventResponse,
  ConsumptionEventsResponse,
} from '@/core/http/api-contracts';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { HistoryService } from '@/features/history/services/history-service';

/** Prepared for future integration; intentionally not registered in dependencies.ts. */
export class HistoryApiService implements HistoryService {
  constructor(private readonly client: ApiClient) {}

  getEvents() {
    return this.client.request<ConsumptionEventsResponse>(API_ENDPOINTS.consumptionEvents.list);
  }

  getEvent(eventId: string) {
    return this.client.request<ConsumptionEventResponse>(
      API_ENDPOINTS.consumptionEvents.detail(eventId),
    );
  }
}
