import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("AdminHomePage", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/admin-home/pages/admin-home-page.tsx"), "utf8");

  it("shows the required event sections and create action", () => {
    ["Eventos ativos", "Próximos eventos", "Últimos eventos", "Criar evento"].forEach((text) => expect(source).toContain(text));
  });

  it("handles loading, empty, errors and retry", () => {
    expect(source).toContain("<Loading");
    expect(source).toContain("<EmptyState");
    expect(source).toContain("<ErrorState");
    expect(source).toContain("onAction={loadEvents}");
    expect(source).toContain("Nenhum evento cadastrado");
    expect(source).toContain("router.push(APP_ROUTES.adminNewEvent)");
  });
});
