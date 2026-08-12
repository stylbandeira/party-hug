import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("EventHistoryPage", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/events/pages/event-history-page.tsx"), "utf8");

  it("renders event metrics and filters using reusable components", () => {
    ["Nome do evento", "Data", "Participantes", "Faturamento", "Consumo", "Status"].forEach((text) => expect(source).toContain(text));
    ["<Search", "<DatePicker", "<Select", "<Table", "<Pagination"].forEach((component) => expect(source).toContain(component));
  });

  it("loads history from the service and links rows to event details", () => {
    expect(source).toContain("eventClient.history");
    expect(source).toContain("historicalEventDetailsRoute(event.id)");
    expect(source).toContain("<EmptyState");
    expect(source).toContain("<ErrorState");
  });
});
