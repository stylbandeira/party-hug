import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("historical event route", () => {
  const page = readFileSync(resolve(process.cwd(), "src/app/historico/eventos/[eventId]/page.tsx"), "utf8");
  const proxy = readFileSync(resolve(process.cwd(), "src/proxy.ts"), "utf8");

  it("reuses event details with a clear return to history", () => {
    expect(page).toContain("<EventDetailsPage");
    expect(page).toContain("backHref={APP_ROUTES.adminHistory}");
    expect(page).toContain('backLabel="Voltar para o histórico"');
  });

  it("protects the historical route", () => {
    expect(proxy).toContain('"/historico/:path*"');
  });
});
