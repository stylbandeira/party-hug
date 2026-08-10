import type { ApiClient } from '@/core/http/api-client';
import { API_ROUTES } from '@/core/http/api-routes';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';
import type { HistoryService } from '@/features/history/services/history-service';

/** Prepared for future integration; intentionally not registered in dependencies.ts. */
export class HistoryApiService implements HistoryService {
  constructor(private readonly client: ApiClient) {}

  getEvents() {
    return this.client.request<ConsumptionEvent[]>(API_ROUTES.history);
  }
}
