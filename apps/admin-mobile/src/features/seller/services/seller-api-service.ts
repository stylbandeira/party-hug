import type { ApiClient } from '@/core/http/api-client';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { CheckoutSession, SellerCard, SellerEstablishment, SellerEvent, SellerInvitation, SellerOrder, SellerOrderItemInput, SellerProduct, SaleItem } from '@/features/seller/models/sale';
import type { SellerService } from '@/features/seller/services/seller-service';
export class SellerApiService implements SellerService {
  constructor(private readonly client: ApiClient) {}
  async getEstablishments() { const response = await this.client.request<{ data: (Omit<SellerEstablishment, 'id'> & { id: string | number })[] }>(API_ENDPOINTS.seller.establishments); return response.data.map((row) => ({ ...row, id: String(row.id) })); }
  async getEvents() { const response = await this.client.request<{ data: (Omit<SellerEvent, 'id'> & { id: string | number })[] }>(API_ENDPOINTS.seller.events); return response.data.map((row) => ({ ...row, id: String(row.id) })); }
  async getInvitations() { const response = await this.client.request<{ data: (Omit<SellerInvitation, 'id' | 'company' | 'event'> & { id: string | number; company: { id: string | number; name: string }; event: { id: string | number; name: string } | null })[] }>(API_ENDPOINTS.seller.invitations); return response.data.map(row => ({ ...row, id: String(row.id), company: { ...row.company, id: String(row.company.id) }, event: row.event ? { ...row.event, id: String(row.event.id) } : null })); }
  async respondToInvitation(invitationId: string, response: 'accepted' | 'rejected') { await this.client.request(API_ENDPOINTS.seller.invitation(invitationId), { method: 'PATCH', body: { response } }); }
  async getProducts(eventId: string) { const response = await this.client.request<{ data: (Omit<SellerProduct, 'id'> & { id: string | number })[] }>(API_ENDPOINTS.seller.products(eventId)); return response.data.map((row) => ({ ...row, id: String(row.id) })); }
  async createOrder(eventId: string, idempotencyKey: string, items: SellerOrderItemInput[]) { const response = await this.client.request<{ data: SellerOrder }>(API_ENDPOINTS.seller.orders(eventId), { method: 'POST', body: { idempotency_key: idempotencyKey, items } }); return response.data; }
  async getSales() { const response = await this.client.request<{ data: SellerOrder[] }>(API_ENDPOINTS.seller.sales); return response.data; }
  async createCheckoutSession(orderId: string) { const response = await this.client.request<{ data: CheckoutSession }>(API_ENDPOINTS.seller.checkoutSessions(orderId), { method: 'POST' }); return response.data; }
  async getCheckoutSession(sessionId: string) { const response = await this.client.request<{ data: CheckoutSession }>(API_ENDPOINTS.seller.checkoutSession(sessionId)); return response.data; }
  async cancelCheckoutSession(sessionId: string) { await this.client.request(API_ENDPOINTS.seller.checkoutSession(sessionId), { method: 'DELETE' }); }
  async findCard(eventId: string, code: string) { const response = await this.client.request<{ data: Omit<SellerCard, 'id'> & { id: string | number } }>(API_ENDPOINTS.seller.findCard(eventId, code)); return { ...response.data, id: String(response.data.id) }; }
  async charge(cardId: string, items: SaleItem[]) { await this.client.request(API_ENDPOINTS.seller.charge(cardId), { method: 'POST', body: { items } }); }
}
