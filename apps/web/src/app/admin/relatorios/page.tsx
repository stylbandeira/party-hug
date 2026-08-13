import { ReportTabs } from "@/features/reports/components/report-tabs";

export default function ReportsPage() {
  return (
    <section className="admin-page reports-page">
      <div className="admin-page__heading">
        <p className="eyebrow">Análises</p>
        <h1>Relatórios</h1>
        <p>Consulte indicadores financeiros e operacionais dos seus eventos.</p>
      </div>
      <ReportTabs />
    </section>
  );
}
