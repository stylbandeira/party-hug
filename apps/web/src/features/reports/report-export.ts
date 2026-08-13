import type { ReportFiltersValue } from "./report-filters";

export const REPORT_EXPORT_FORMATS = ["csv", "xlsx", "pdf"] as const;
export type ReportExportFormat = (typeof REPORT_EXPORT_FORMATS)[number];
export type ReportCategory = "financial" | "tickets" | "consumption" | "cards" | "products";

export type ReportExportRequest = {
  category: ReportCategory;
  format: ReportExportFormat;
  filters: ReportFiltersValue;
};

export interface ReportExportService {
  export(request: ReportExportRequest): Promise<Blob>;
}

export class PendingReportExportService implements ReportExportService {
  async export(request: ReportExportRequest): Promise<Blob> {
    void request;
    throw new Error("A exportação de relatórios ainda não está disponível.");
  }
}

export function reportExportFilename(category: ReportCategory, format: ReportExportFormat, date = new Date()): string {
  return `party-hug-${category}-${date.toISOString().slice(0, 10)}.${format}`;
}
