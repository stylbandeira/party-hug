import type { ApiClient } from '@/core/http/api-client';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { SellerCard, SellerEstablishment, SellerEvent, SellerProduct, SaleItem } from '@/features/seller/models/sale';
import type { SellerService } from '@/features/seller/services/seller-service';
export class SellerApiService implements SellerService {
  constructor(private readonly client: ApiClient) {}
  async getEstablishments() { const response = await this.client.request<{ data: (Omit<SellerEstablishment, 'id'> & { id: string | number })[] }>(API_ENDPOINTS.seller.establishments); return response.data.map((row) => ({ ...row, id: String(row.id) })); }
  async getEvents() { const response = await this.client.request<{ data: (Omit<SellerEvent, 'id'> & { id: string | number })[] }>(API_ENDPOINTS.seller.events); return response.data.map((row) => ({ ...row, id: String(row.id) })); }
  async getProducts(eventId: string) { const response = await this.client.request<{ data: (Omit<SellerProduct, 'id'> & { id: string | number })[] }>(API_ENDPOINTS.seller.products(eventId)); return response.data.map((row) => ({ ...row, id: String(row.id) })); }
  async findCard(eventId: string, code: string) { const response = await this.client.request<{ data: Omit<SellerCard, 'id'> & { id: string | number } }>(API_ENDPOINTS.seller.findCard(eventId, code)); return { ...response.data, id: String(response.data.id) }; }
  async charge(cardId: string, items: SaleItem[]) { await this.client.request(API_ENDPOINTS.seller.charge(cardId), { method: 'POST', body: { items } }); }
}
