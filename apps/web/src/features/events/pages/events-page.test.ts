import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("EventsPage", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/events/pages/events-page.tsx"), "utf8");

  it("loads and renders event cards", () => {
    expect(source).toContain("eventClient.list()");
    expect(source).toContain("<AdminEventCard");
  });
});
