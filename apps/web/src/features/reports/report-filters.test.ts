import { describe, expect, it } from "vitest";
import { EMPTY_REPORT_FILTERS, normalizeReportFilters, validateReportPeriod } from "./report-filters";

describe("report filters", () => {
  it("validates the report period", () => {
    expect(validateReportPeriod({ ...EMPTY_REPORT_FILTERS, dateFrom: "2026-08-10", dateTo: "2026-08-01" })).toBeDefined();
    expect(validateReportPeriod({ ...EMPTY_REPORT_FILTERS, dateFrom: "2026-08-01", dateTo: "2026-08-10" })).toBeUndefined();
  });

  it("removes extra spaces from searchable fields", () => {
    expect(normalizeReportFilters({ ...EMPTY_REPORT_FILTERS, product: "  Água  ", client: "  Maria  " })).toMatchObject({ product: "Água", client: "Maria" });
  });
});
