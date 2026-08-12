import { describe, expect, it } from "vitest";
import { getCardPurchases } from "./get-card-purchases";

describe("getCardPurchases", () => {
  it("keeps only consumption movements as purchases", () => {
    const movement = { amount: "10.00", description: null, occurred_at: "2026-01-01T00:00:00Z" };
    const purchases = getCardPurchases([
      { ...movement, id: 1, type: "credit" },
      { ...movement, id: 2, type: "consumption" },
      { ...movement, id: 3, type: "payment" },
    ]);

    expect(purchases.map(({ id }) => id)).toEqual([2]);
  });
});
