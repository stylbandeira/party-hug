import type { ApiClient } from '@/core/http/api-client';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { PublicEvent, UserTicket } from '@/features/tickets/models/ticket';

export class TicketService {
  constructor(private readonly client: ApiClient) {}
  async searchEvents(search: string): Promise<PublicEvent[]> {
    const response = await this.client.request<{ data: PublicEvent[] }>(API_ENDPOINTS.tickets.events(search));
    return response.data.map((event) => ({ ...event, id: String(event.id) }));
  }
  async listMine(): Promise<UserTicket[]> {
    const response = await this.client.request<{ data: UserTicket[] }>(API_ENDPOINTS.tickets.mine);
    return response.data;
  }
  async buy(eventId: string, tickets: Array<{ ticket_batch_id: string; document_type: 'cpf' | 'passport'; document: string }>) {
    return this.client.request<{ data: UserTicket[] }, { tickets: typeof tickets }>(
      API_ENDPOINTS.tickets.buy(eventId), { method: 'POST', body: { tickets } },
    );
  }
}
