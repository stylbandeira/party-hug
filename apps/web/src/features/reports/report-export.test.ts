import { describe, expect, it } from "vitest";
import { EMPTY_REPORT_FILTERS } from "./report-filters";
import { PendingReportExportService, REPORT_EXPORT_FORMATS, reportExportFilename } from "./report-export";

describe("report export preparation", () => {
  it("supports the planned formats", () => {
    expect(REPORT_EXPORT_FORMATS).toEqual(["csv", "xlsx", "pdf"]);
  });

  it("builds a predictable filename", () => {
    expect(reportExportFilename("financial", "xlsx", new Date("2026-08-12T12:00:00Z"))).toBe("party-hug-financial-2026-08-12.xlsx");
  });

  it("fails explicitly while the real exporter is pending", async () => {
    await expect(new PendingReportExportService().export({ category: "products", format: "csv", filters: EMPTY_REPORT_FILTERS })).rejects.toThrow("ainda não está disponível");
  });
});
