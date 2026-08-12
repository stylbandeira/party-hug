export type ConsumptionCardStatus = "active" | "blocked" | "closed";

export type ConsumptionCardHolder = {
  id: number;
  name: string;
  cpf: string | null;
  rg: string | null;
};

export type ConsumptionCardResponse = {
  id: number;
  event_id: number;
  user_id: number;
  code: string;
  qr_code: string;
  status: ConsumptionCardStatus;
  credit_balance: string;
  amount_consumed: string;
  amount_due: string;
  user: ConsumptionCardHolder;
  created_at: string;
  updated_at: string;
};

export type ConsumptionCardListResponse = {
  data: ConsumptionCardResponse[];
  links: Record<string, unknown>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

export type CardMovementType = "credit" | "consumption" | "payment" | "adjustment";

export type CardMovementResponse = {
  id: number;
  type: CardMovementType;
  amount: string;
  description: string | null;
  occurred_at: string;
};

export type ConsumptionCardDetailsResponse = ConsumptionCardResponse & {
  holder: ConsumptionCardHolder & { email: string; phone: string | null };
  event: {
    id: number;
    name: string;
    starts_at: string;
    ends_at: string;
  };
  movements: CardMovementResponse[];
};

export type ConsumptionTransactionItemResponse = {
  id: number;
  product: { id: number; name: string; description: string | null };
  quantity: number;
  unit_price: string;
  total_amount: string;
};

export type ConsumptionTransactionResponse = {
  id: number;
  card_id: number;
  total_amount: string;
  occurred_at: string;
  items: ConsumptionTransactionItemResponse[];
};

export type ConsumptionTransactionListResponse = {
  data: ConsumptionTransactionResponse[];
  links: Record<string, unknown>;
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};
