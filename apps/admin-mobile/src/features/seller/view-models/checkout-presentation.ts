import type { CheckoutSession } from '@/features/seller/models/sale';

export type CheckoutDisplayStatus =
  | 'pending'
  | 'reconnecting'
  | 'refused'
  | 'completed'
  | 'cancelled'
  | 'expired';

export function firstSearchParam(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  return first?.trim() || undefined;
}

export function getCheckoutDisplayStatus(
  session: CheckoutSession,
  now: number,
  connectionLost = false,
): CheckoutDisplayStatus {
  if (session.status === 'completed') return 'completed';
  if (session.status === 'cancelled') return 'cancelled';
  if (session.status === 'expired' || new Date(session.expires_at).getTime() <= now) return 'expired';
  if (session.failure_reason) return 'refused';
  return connectionLost ? 'reconnecting' : 'pending';
}
