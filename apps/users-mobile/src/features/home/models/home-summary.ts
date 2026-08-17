import {
  calculateAmountToPay,
  type ConsumptionCard,
} from '@/features/home/models/consumption-card';

export type HomeSummary = {
  availableCredit: number;
  consumedAmount: number;
  amountToPay: number;
};

export function createHomeSummary(card: ConsumptionCard): HomeSummary {
  return {
    availableCredit: Math.max(card.availableBalance ?? card.creditLimit - card.consumedAmount, 0),
    consumedAmount: card.consumedAmount,
    amountToPay: calculateAmountToPay(card.consumedAmount, card.creditLimit),
  };
}
