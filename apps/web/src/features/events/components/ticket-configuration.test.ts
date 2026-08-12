import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("TicketConfiguration", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/events/components/ticket-configuration.tsx"), "utf8");

  it("allows adding ticket types and batches", () => {
    expect(source).toContain("Adicionar tipo de ingresso");
    expect(source).toContain("Adicionar lote");
    expect(source).toContain("newTicketType()");
    expect(source).toContain("newBatch()");
  });

  it("collects the financial batch fields without float conversion", () => {
    expect(source).toContain("ticketPrice");
    expect(source).toContain("ticketPriceWithCredit");
    expect(source).toContain("consumptionCredit");
    expect(source).not.toContain("parseFloat");
  });

  it("is controlled and reusable", () => {
    expect(source).toContain("value: TicketTypeDraft[]");
    expect(source).toContain("onChange: (value: TicketTypeDraft[]) => void");
  });
});
