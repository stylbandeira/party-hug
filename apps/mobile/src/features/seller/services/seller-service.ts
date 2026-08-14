import type { SellerCard, SellerEstablishment, SellerEvent, SellerProduct, SaleItem } from '@/features/seller/models/sale';
export interface SellerService {
  getEstablishments(): Promise<SellerEstablishment[]>;
  getEvents(): Promise<SellerEvent[]>;
  getProducts(eventId: string): Promise<SellerProduct[]>;
  findCard(eventId: string, code: string): Promise<SellerCard>;
  charge(cardId: string, items: SaleItem[]): Promise<void>;
}
