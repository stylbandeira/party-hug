import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("TicketBatchForm", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/events/components/ticket-batch-form.tsx"), "utf8");

  it("contains every batch field", () => {
    [
      "Nome do lote",
      "Valor sem consumação",
      "Valor com consumação",
      "Crédito de consumação",
      "Quantidade",
      "Período de validade",
      "Data inicial",
      "Data final",
    ].forEach((label) => expect(source).toContain(label));
  });

  it("keeps financial values as controlled decimal strings", () => {
    expect(source).toContain('step="0.01"');
    expect(source).toContain('min="0"');
    expect(source).toContain('leading="R$"');
    expect(source).not.toContain("parseFloat");
    expect(source).not.toContain("Number(");
  });

  it("supports optional quantity, errors, disabled state and removal", () => {
    expect(source).toContain("Opcional para lotes sem limite.");
    expect(source).toContain("TicketBatchFormErrors");
    expect(source).toContain("disabled={disabled}");
    expect(source).toContain("onRemove");
  });
});
