import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("ReportExportActions", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/reports/components/report-export-actions.tsx"), "utf8");

  it("shows every planned format without activating unfinished downloads", () => {
    ["CSV", "XLSX", "PDF"].forEach((format) => expect(source).toContain(format));
    expect(source).toContain("disabled");
    expect(source).toContain("Em breve");
  });
});
