import type { Checkout } from '@/features/payment/models/checkout';

export interface CheckoutService {
  getCheckout(token: string): Promise<Checkout>;
  authorize(token: string, cardId: string): Promise<PaymentResult>;
}

export type PaymentResult = {
  transactionId: string;
  status: 'approved';
  total: number;
  balanceUsed: number;
  excessAmount: number;
  updatedBalance: number;
};
