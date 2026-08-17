import type { CheckoutSession, SellerCard, SellerEstablishment, SellerEvent, SellerInvitation, SellerOrder, SellerOrderItemInput, SellerProduct, SaleItem } from '@/features/seller/models/sale';
export interface SellerService {
  getEstablishments(): Promise<SellerEstablishment[]>;
  getEvents(): Promise<SellerEvent[]>;
  getInvitations(): Promise<SellerInvitation[]>;
  respondToInvitation(invitationId: string, response: 'accepted' | 'rejected'): Promise<void>;
  getProducts(eventId: string): Promise<SellerProduct[]>;
  createOrder(eventId: string, idempotencyKey: string, items: SellerOrderItemInput[]): Promise<SellerOrder>;
  getSales(): Promise<SellerOrder[]>;
  createCheckoutSession(orderId: string): Promise<CheckoutSession>;
  getCheckoutSession(sessionId: string): Promise<CheckoutSession>;
  cancelCheckoutSession(sessionId: string): Promise<void>;
  findCard(eventId: string, code: string): Promise<SellerCard>;
  charge(cardId: string, items: SaleItem[]): Promise<void>;
}
