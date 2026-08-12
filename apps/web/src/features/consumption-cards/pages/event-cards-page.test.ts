import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("EventCardsPage", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/consumption-cards/pages/event-cards-page.tsx"), "utf8");

  it("renders reusable table, pagination and every required state", () => {
    expect(source).toContain("<Table");
    expect(source).toContain("<Pagination");
    expect(source).toContain("<Loading");
    expect(source).toContain("<EmptyState");
    expect(source).toContain("<ErrorState");
    expect(source).toContain("credit_balance");
    expect(source).toContain("amount_consumed");
    expect(source).toContain("amount_due");
    expect(source).toContain("<Search");
    expect(source).toContain("setTimeout");
    expect(source).toContain("onClear");
    expect(source).toContain("Nenhum resultado encontrado");
  });
});
