import type { SellerService } from '@/features/seller/services/seller-service';

export const mockSellerService: SellerService = {
  getEstablishments: async () => [{ id: '1', name: 'Club Party Hug' }],
  getEvents: async () => [{ id: '1', name: 'Noite Neon', starts_at: new Date().toISOString() }],
  getInvitations: async () => [],
  respondToInvitation: async () => undefined,
  getProducts: async () => [],
  findCard: async () => { throw new Error('Card lookup requires API mode.'); },
  charge: async () => undefined,
};
