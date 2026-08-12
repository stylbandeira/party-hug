import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("event KPI cards", () => {
  const card = readFileSync(resolve(process.cwd(), "src/features/events/components/event-kpi-card.tsx"), "utf8");
  const page = readFileSync(resolve(process.cwd(), "src/features/events/pages/event-details-page.tsx"), "utf8");

  it("uses one reusable card for the six required indicators", () => {
    expect(card).toContain("export function EventKpiCard");
    ["Faturamento", "Consumo", "Ingressos", "Clientes", "Créditos", "Valores pendentes"].forEach((label) => expect(page).toContain(`label="${label}"`));
    expect(page.match(/<EventKpiCard/g)).toHaveLength(6);
  });
});
