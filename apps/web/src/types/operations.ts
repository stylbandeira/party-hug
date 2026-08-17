export type OperationStatus = "pending_payment" | "paid" | "payment_failed" | "cancelled" | "expired";
export type OperationalOrder = {
  id: string; status: OperationStatus; total: string; created_at: string;
  event: { id: number; name: string }; seller: { id: number; name: string };
  transaction: null | { id: string; status: string; total: string; balance_used: string; excess_amount: string; occurred_at: string };
  failure: null | { reason: string; occurred_at: string };
  items: { name: string; quantity: number; unit_price: string; total: string }[];
};
export type OperationsResponse = {
  data: OperationalOrder[];
  summary: { total_sold: string; orders_count: number; refused_payments: number; by_seller: { seller_id: number; seller_name: string; orders_count: number; total_sold: string }[] };
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  filters: { events: { id: number; name: string }[]; sellers: { id: number; name: string }[] };
};
