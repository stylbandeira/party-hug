import { describe, expect, it } from '@jest/globals';

import type { CheckoutSession } from '@/features/seller/models/sale';
import { type CheckoutDisplayStatus, firstSearchParam, getCheckoutDisplayStatus } from '@/features/seller/view-models/checkout-presentation';

const now = new Date('2026-08-20T12:00:00.000Z').getTime();
const session = (values: Partial<CheckoutSession> = {}): CheckoutSession => ({
  id: 'session-1',
  order_id: 'order-1',
  status: 'pending',
  total: '25.00',
  expires_at: '2026-08-20T12:05:00.000Z',
  ...values,
});

describe('checkout presentation status', () => {
  it('rejects a restored checkout route without a valid order identifier', () => {
    expect(firstSearchParam(undefined)).toBeUndefined();
    expect(firstSearchParam('   ')).toBeUndefined();
    expect(firstSearchParam(['order-1', 'order-2'])).toBe('order-1');
  });

  const cases: [CheckoutSession, boolean, CheckoutDisplayStatus][] = [
    [session(), false, 'pending'],
    [session(), true, 'reconnecting'],
    [session({ failure_reason: 'Saldo insuficiente.' }), false, 'refused'],
    [session({ status: 'completed' }), false, 'completed'],
    [session({ status: 'cancelled' }), false, 'cancelled'],
    [session({ status: 'expired' }), false, 'expired'],
    [session({ expires_at: '2026-08-20T11:59:59.000Z' }), false, 'expired'],
  ];

  it.each(cases)('maps the checkout lifecycle to %s', (checkout, disconnected, expected) => {
    expect(getCheckoutDisplayStatus(checkout, now, disconnected)).toBe(expected);
  });
});
