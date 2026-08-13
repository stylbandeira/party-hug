import { Badge, Button } from "@/components/ui";
import { REPORT_EXPORT_FORMATS, type ReportCategory } from "../report-export";
import type { ReportFiltersValue } from "../report-filters";

const formatLabels = { csv: "CSV", xlsx: "XLSX", pdf: "PDF" } as const;

type ReportExportActionsProps = {
  category: ReportCategory;
  filters: ReportFiltersValue;
};

export function ReportExportActions({ category, filters }: ReportExportActionsProps) {
  return (
    <section className="report-export" aria-labelledby="report-export-title" data-report-category={category} data-has-filters={Object.values(filters).some(Boolean)}>
      <div className="report-export__heading">
        <div>
          <div className="report-export__title-row"><h2 id="report-export-title">Exportar relatório</h2><Badge variant="primary">Em breve</Badge></div>
          <p>Estrutura preparada para gerar arquivos nos formatos disponíveis em um próximo ciclo.</p>
        </div>
      </div>
      <div className="report-export__formats" aria-label="Formatos de exportação indisponíveis">
        {REPORT_EXPORT_FORMATS.map((format) => <Button aria-label={`Exportar em ${formatLabels[format]} — em breve`} disabled key={format} type="button" variant="secondary">{formatLabels[format]}</Button>)}
      </div>
    </section>
  );
}
