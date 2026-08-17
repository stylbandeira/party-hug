import type { ApiClient } from '@/core/http/api-client';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';
import type { HistoryService } from '@/features/history/services/history-service';

type ApiPayment = {
  id: string;
  event: { id: string; name: string };
  total: string;
  balance_used: string;
  excess_amount: string;
  occurred_at: string;
  items: { id: string | number; name: string; quantity: number; unit_price: string; total: string }[];
};

export class HistoryApiService implements HistoryService {
  constructor(private readonly client: ApiClient) {}

  async getEvents(): Promise<ConsumptionEvent[]> {
    const response = await this.client.request<{ data: ApiPayment[] }>(API_ENDPOINTS.myPayments);
    return response.data.map((payment) => ({
      id: payment.id,
      venueName: payment.event.name,
      eventName: payment.event.name,
      date: payment.occurred_at,
      creditAmount: Number(payment.balance_used),
      consumedAmount: Number(payment.total),
      amountPaid: Number(payment.excess_amount),
      status: 'closed',
      items: payment.items.map((item) => ({
        id: String(item.id),
        name: item.name,
        quantity: item.quantity,
        unitPrice: Number(item.unit_price),
        totalPrice: Number(item.total),
        consumedAt: payment.occurred_at,
      })),
    }));
  }
}
