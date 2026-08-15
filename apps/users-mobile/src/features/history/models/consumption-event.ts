export type ConsumptionItem = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  consumedAt: string;
};

export type ConsumptionEvent = {
  id: string;
  venueName: string;
  eventName: string;
  date: string;
  creditAmount: number;
  consumedAmount: number;
  amountPaid: number;
  status: 'open' | 'closed';
  items: ConsumptionItem[];
};
