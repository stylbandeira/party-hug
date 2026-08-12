import type { CardMovementResponse } from "@/types/consumption-card";

export function getCardPurchases(movements: readonly CardMovementResponse[]) {
  return movements.filter((movement) => movement.type === "consumption");
}
