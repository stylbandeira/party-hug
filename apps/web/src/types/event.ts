export type EventPaymentMode = "prepaid" | "postpaid";
export type EventStatus = "draft" | "active" | "finished" | "cancelled";

export type CreateEventRequest = {
  name: string;
  date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  payment_mode: EventPaymentMode;
  image?: File;
  cover_image?: File;
  ticket_types?: string;
};

export type EventResponse = {
  id: number;
  name: string;
  image_url: string | null;
  cover_image_url: string | null;
  starts_at: string;
  ends_at: string;
  payment_mode: EventPaymentMode;
  status: EventStatus;
  created_by: number;
  created_at: string;
  updated_at: string;
};

export type EventListResponse = {
  data: EventResponse[];
  links?: Record<string, unknown>;
  meta?: Record<string, unknown>;
};

export type EventHistoryResponse = EventResponse & {
  participants_count: number;
  revenue_amount: string;
  consumption_amount: string;
};

export type EventHistoryListResponse = {
  data: EventHistoryResponse[];
  links: Record<string, unknown>;
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};

export type EventSummaryResponse = {
  tickets_sold: number;
  ticket_revenue: string;
  credits_added: string;
  total_consumption: string;
  amount_paid: string;
  amount_pending: string;
  active_cards: number;
  revenue: string;
  clients: number;
};

export type ProductSalesSummaryResponse = { product_id: number; product_name: string; quantity: number; average_unit_price: string; amount: string };
export type TicketSalesSummaryResponse = {
  ticket_type_id: number;
  ticket_type: string;
  ticket_batch_id: number;
  ticket_batch: string;
  quantity: number;
  revenue: string;
  credit_granted: string;
};
