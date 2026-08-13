export type ReportFiltersValue = {
  dateFrom: string;
  dateTo: string;
  eventId: string;
  product: string;
  client: string;
};

export const EMPTY_REPORT_FILTERS: ReportFiltersValue = {
  dateFrom: "",
  dateTo: "",
  eventId: "",
  product: "",
  client: "",
};

export function validateReportPeriod({ dateFrom, dateTo }: ReportFiltersValue): string | undefined {
  if (dateFrom && dateTo && dateTo < dateFrom) return "A data final deve ser igual ou posterior à data inicial.";
  return undefined;
}

export function normalizeReportFilters(filters: ReportFiltersValue): ReportFiltersValue {
  return { ...filters, product: filters.product.trim(), client: filters.client.trim() };
}
