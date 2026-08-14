import type { SellerCard, SellerEvent, SellerProduct, SaleItem } from '@/features/seller/models/sale';
export interface SellerService {
  getEvents(): Promise<SellerEvent[]>;
  getProducts(eventId: string): Promise<SellerProduct[]>;
  findCard(eventId: string, code: string): Promise<SellerCard>;
  charge(cardId: string, items: SaleItem[]): Promise<void>;
}
