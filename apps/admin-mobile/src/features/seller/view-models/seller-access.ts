import type { User } from '@/features/auth/models/auth';

export function canAccessSellerSales(profile?: User['profile']): boolean {
  return profile === 'seller';
}
