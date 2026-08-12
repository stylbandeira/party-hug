import type { ConsumptionTransactionResponse } from "@/types/consumption-card";

export type ConsumptionRow = {
  id: string;
  occurredAt: string;
  productName: string;
  quantity: number;
  unitPrice: string;
  totalAmount: string;
};

export function getConsumptionRows(transactions: readonly ConsumptionTransactionResponse[]): ConsumptionRow[] {
  return transactions.flatMap((transaction) => transaction.items.map((item) => ({
    id: `${transaction.id}-${item.id}`,
    occurredAt: transaction.occurred_at,
    productName: item.product.name,
    quantity: item.quantity,
    unitPrice: item.unit_price,
    totalAmount: item.total_amount,
  })));
}
