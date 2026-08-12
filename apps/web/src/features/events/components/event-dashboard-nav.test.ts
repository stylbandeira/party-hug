import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("EventDashboardNav", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/events/components/event-dashboard-nav.tsx"), "utf8");

  it("provides every event dashboard destination", () => {
    ["Resumo", "Cartões", "Vendas", "Ingressos", "Relatórios"].forEach((label) => expect(source).toContain(label));
    ["adminEventDetailsRoute", "adminEventCardsRoute", "adminEventSalesRoute", "adminEventTicketsRoute", "adminEventReportsRoute"].forEach((route) => expect(source).toContain(route));
  });

  it("marks the current destination", () => {
    expect(source).toContain('aria-current={pathname === item.href ? "page" : undefined}');
  });
});
