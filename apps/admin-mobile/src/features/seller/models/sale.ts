export type SellerEventStatus = 'draft' | 'active' | 'finished' | 'cancelled';
export type SellerEvent = { id: string; name: string; starts_at: string | null; ends_at: string | null; status: SellerEventStatus; sales_available: boolean };
export type SellerEstablishment = { id: string; name: string };
export type SellerProduct = { id: string; name: string; description: string | null; category?: string | null; image_url: string | null; price: string; available: boolean };
export type SellerCard = { id: string; code: string; credit_balance: string; user: { name: string } };
export type SaleItem = { event_product_id: number; quantity: number };
export type SellerOrderItemInput = SaleItem & { expected_unit_price: string };
export type SellerOrder = { id: string; status: 'pending_payment' | 'paid'; total: string; expires_at: string };
export type CheckoutSession = {
  id: string;
  order_id: string;
  status: 'pending' | 'completed' | 'cancelled' | 'expired';
  total: string;
  expires_at: string;
  qr_code_payload?: string;
  failure_reason?: string | null;
  operation?: { id: string; status: 'approved' };
};
export type SellerInvitation = { id: string; email: string; status: 'pending'; company: { id: string; name: string }; event: { id: string; name: string } | null; created_at: string };
