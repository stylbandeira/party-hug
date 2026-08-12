import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("AdminEventCard", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/admin-home/components/admin-event-card.tsx"), "utf8");

  it("shows name, date, time and visual status", () => {
    expect(source).toContain("event.name");
    expect(source).toContain("<dt>Data</dt>");
    expect(source).toContain("<dt>Horário</dt>");
    expect(source).toContain("<Badge");
  });

  it("links the whole card to event details", () => {
    expect(source).toContain('className="admin-event-card-link"');
    expect(source).toContain("adminEventDetailsRoute(event.id)");
    expect(source).toContain("Abrir detalhes de");
  });
});
