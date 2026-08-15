import type { ConsumptionEvent } from '@/features/history/models/consumption-event';

export interface HistoryService {
  getEvents(): Promise<ConsumptionEvent[]>;
}
