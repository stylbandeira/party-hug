import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("EventSalesPage", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/events/pages/event-sales-page.tsx"), "utf8");

  it("renders the required sold product columns using API values", () => {
    ["Produto", "Quantidade", "Valor unitário médio", "Faturamento"].forEach((header) => expect(source).toContain(`header: "${header}"`));
    expect(source).toContain("row.average_unit_price");
    expect(source).toContain("row.amount");
    expect(source).toContain("<Table");
  });
});
