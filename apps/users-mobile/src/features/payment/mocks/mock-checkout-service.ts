import type { CheckoutService } from '@/features/payment/services/checkout-service';

export const mockCheckoutService: CheckoutService = {
  async getCheckout() {
    return {
      id: 'checkout-demo', establishment: 'Bar Party Hug', eventId: 'event-1',
      eventName: 'Festival Party Hug', total: 32.5, expiresAt: new Date(Date.now() + 300_000).toISOString(),
      items: [{ name: 'Combo festa', quantity: 1, unitPrice: 32.5, total: 32.5 }],
    };
  },
  async authorize() {
    return { transactionId: 'payment-demo', status: 'approved', total: 32.5, balanceUsed: 14.5, excessAmount: 18, updatedBalance: 0 };
  },
};
