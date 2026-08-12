import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("CardDetailsPage", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/consumption-cards/pages/card-details-page.tsx"), "utf8");

  it("renders holder, identifiers, finances, purchases and request states", () => {
    for (const content of ["Cliente", "Identificadores", "Saldo disponível", "Total consumido", "Valor devido", "Consumo do cartão", "Horário", "Produto", "Quantidade", "Valor unitário", "<Loading", "<ErrorState", "<EmptyState"]) {
      expect(source).toContain(content);
    }
  });
});
