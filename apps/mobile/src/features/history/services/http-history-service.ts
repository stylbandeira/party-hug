import { apiFetch } from '@/core/api/api-client';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';
import type { HistoryService } from '@/features/history/services/history-service';

export class HttpHistoryService implements HistoryService {
  getEvents() {
    return apiFetch<ConsumptionEvent[]>('/history');
  }
}
