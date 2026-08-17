export type ConsumptionCard = {
  id: string;
  customerName: string;
  eventId: string;
  venueName: string;
  eventName?: string;
  creditLimit: number;
  availableBalance?: number;
  consumedAmount: number;
  amountToPay: number;
  qrCodeValue: string;
  status: 'active' | 'blocked' | 'closed';
};

export type ConsumptionCardInput = Omit<ConsumptionCard, 'amountToPay'>;

export function calculateAmountToPay(consumedAmount: number, creditLimit: number) {
  return Math.max(consumedAmount - creditLimit, 0);
}

export function createConsumptionCard(input: ConsumptionCardInput): ConsumptionCard {
  return {
    ...input,
    amountToPay: calculateAmountToPay(input.consumedAmount, input.creditLimit),
  };
}

export function normalizeConsumptionCard(card: ConsumptionCard): ConsumptionCard {
  return createConsumptionCard(card);
}
