import type { SellerService } from '@/features/seller/services/seller-service';

export const mockSellerService: SellerService = {
  getEstablishments: async () => [{ id: '1', name: 'Club Party Hug' }],
  getEvents: async () => [{ id: '1', name: 'Noite Neon', starts_at: new Date().toISOString(), ends_at: null, status: 'active', sales_available: true }],
  getInvitations: async () => [],
  respondToInvitation: async () => undefined,
  getProducts: async () => [],
  createOrder: async () => ({ id: 'mock-order', status: 'pending_payment', total: '0.00', expires_at: new Date().toISOString() }),
  getSales: async () => [],
  createCheckoutSession: async (orderId) => ({ id: 'mock-session', order_id: orderId, status: 'pending', total: '0.00', expires_at: new Date(Date.now() + 300_000).toISOString(), qr_code_payload: 'partyhug://checkout?token=mock' }),
  getCheckoutSession: async (sessionId) => ({ id: sessionId, order_id: 'mock-order', status: 'pending', total: '0.00', expires_at: new Date(Date.now() + 300_000).toISOString() }),
  cancelCheckoutSession: async () => undefined,
  findCard: async () => { throw new Error('Card lookup requires API mode.'); },
  charge: async () => undefined,
};
