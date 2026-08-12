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
