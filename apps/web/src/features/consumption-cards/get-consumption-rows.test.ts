import { describe, expect, it } from "vitest";
import { getConsumptionRows } from "./get-consumption-rows";

describe("getConsumptionRows", () => {
  it("creates one table row per transaction item", () => {
    const rows = getConsumptionRows([{
      id: 7,
      card_id: 2,
      total_amount: "25.00",
      occurred_at: "2026-08-12T20:00:00Z",
      items: [
        { id: 1, product: { id: 3, name: "Água", description: null }, quantity: 2, unit_price: "5.00", total_amount: "10.00" },
        { id: 2, product: { id: 4, name: "Drink", description: null }, quantity: 1, unit_price: "15.00", total_amount: "15.00" },
      ],
    }]);

    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ id: "7-1", productName: "Água", quantity: 2, unitPrice: "5.00", totalAmount: "10.00" });
  });
});
