import type { SellerEvent } from '@/features/seller/models/sale';

export type SellerEventAvailability = 'available' | 'future' | 'closed';

export function getSellerEventAvailability(event: SellerEvent, now = new Date()): SellerEventAvailability {
  if (event.status === 'finished' || event.status === 'cancelled') return 'closed';
  if (!event.starts_at || new Date(event.starts_at).getTime() > now.getTime()) return 'future';
  return event.status === 'active' && event.sales_available ? 'available' : 'future';
}
