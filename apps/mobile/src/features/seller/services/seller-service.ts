import type { SellerCard, SellerEstablishment, SellerEvent, SellerInvitation, SellerProduct, SaleItem } from '@/features/seller/models/sale';
export interface SellerService {
  getEstablishments(): Promise<SellerEstablishment[]>;
  getEvents(): Promise<SellerEvent[]>;
  getInvitations(): Promise<SellerInvitation[]>;
  respondToInvitation(invitationId: string, response: 'accepted' | 'rejected'): Promise<void>;
  getProducts(eventId: string): Promise<SellerProduct[]>;
  findCard(eventId: string, code: string): Promise<SellerCard>;
  charge(cardId: string, items: SaleItem[]): Promise<void>;
}
