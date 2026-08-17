import { ApiClientError, type ApiClient } from '@/core/http/api-client';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import type { Checkout } from '@/features/payment/models/checkout';
import type { CheckoutService, PaymentResult } from '@/features/payment/services/checkout-service';

type ApiCheckout = {
  id: string;
  establishment: string;
  event: { id: string | number; name: string };
  total: string;
  expires_at: string;
  items: { name: string; quantity: number; unit_price: string; total: string }[];
};

export class CheckoutApiService implements CheckoutService {
  constructor(private readonly client: ApiClient) {}

  async getCheckout(token: string): Promise<Checkout> {
    const { data } = await this.client.request<{ data: ApiCheckout }>(API_ENDPOINTS.checkout.detail(token));
    return {
      id: data.id,
      establishment: data.establishment,
      eventId: String(data.event.id),
      eventName: data.event.name,
      total: Number(data.total),
      expiresAt: data.expires_at,
      items: data.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unitPrice: Number(item.unit_price),
        total: Number(item.total),
      })),
    };
  }

  async authorize(token: string, cardId: string): Promise<PaymentResult> {
    const { data } = await this.client.request<{ data: {
      transaction: { id: string; status: 'approved'; total_amount: string; balance_used: string; excess_amount: string };
      card: { credit_balance: string };
    } }>(API_ENDPOINTS.checkout.authorize(token), {
      body: { card_id: cardId },
      method: 'POST',
    });
    return {
      transactionId: data.transaction.id,
      status: data.transaction.status,
      total: Number(data.transaction.total_amount),
      balanceUsed: Number(data.transaction.balance_used),
      excessAmount: Number(data.transaction.excess_amount),
      updatedBalance: Number(data.card.credit_balance),
    };
  }
}

export function checkoutErrorMessage(error: unknown): string {
  if (!(error instanceof ApiClientError)) return 'Não foi possível concluir o pagamento. Tente novamente.';
  if (error.status === 404) return 'QR Code inválido. Confira o código apresentado pelo vendedor.';
  const detail = error.errors?.checkout?.[0] ?? error.errors?.card_id?.[0];
  return detail ?? (error.code === 'network'
    ? 'Sem conexão com a API. Verifique sua internet e tente novamente.'
    : 'Não foi possível concluir o pagamento. Tente novamente.');
}
