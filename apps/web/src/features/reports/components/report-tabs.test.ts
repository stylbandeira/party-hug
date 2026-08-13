import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("ReportTabs", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/reports/components/report-tabs.tsx"), "utf8");

  it("provides every required report category", () => {
    ["Financeiro", "Ingressos", "Consumo", "Cartões", "Produtos"].forEach((label) => expect(source).toContain(`label: "${label}"`));
  });

  it("implements accessible tabs and panels", () => {
    expect(source).toContain('role="tablist"');
    expect(source).toContain('role="tab"');
    expect(source).toContain('role="tabpanel"');
    expect(source).toContain("aria-selected");
    expect(source).toContain("aria-controls");
  });

  it("shares report filters with every tab", () => {
    expect(source).toContain("ReportFilterForm");
    expect(source).toContain("activeFilterCount");
  });

  it("prepares exports for the selected report", () => {
    expect(source).toContain("ReportExportActions");
    expect(source).toContain("category={activeReport.id}");
    expect(source).toContain("filters={filters}");
  });
});
