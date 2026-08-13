"use client";

import { Card } from "@/components/ui";
import { useState } from "react";
import { EMPTY_REPORT_FILTERS, type ReportFiltersValue } from "../report-filters";
import { ReportExportActions } from "./report-export-actions";
import { ReportFilterForm } from "./report-filter-form";

export const REPORT_TABS = [
  { id: "financial", label: "Financeiro", title: "Relatório financeiro", description: "Receitas, créditos, valores pagos e valores pendentes dos eventos." },
  { id: "tickets", label: "Ingressos", title: "Relatório de ingressos", description: "Vendas, faturamento e créditos concedidos por tipo e lote de ingresso." },
  { id: "consumption", label: "Consumo", title: "Relatório de consumo", description: "Movimentações de consumo consolidadas por evento e período." },
  { id: "cards", label: "Cartões", title: "Relatório de cartões", description: "Crédito recebido, consumo, pagamentos e saldo de cada cartão." },
  { id: "products", label: "Produtos", title: "Relatório de produtos", description: "Quantidade vendida e faturamento agrupados por produto." },
] as const;

type ReportTabId = (typeof REPORT_TABS)[number]["id"];

export function ReportTabs() {
  const [activeTab, setActiveTab] = useState<ReportTabId>(REPORT_TABS[0].id);
  const [filters, setFilters] = useState<ReportFiltersValue>(EMPTY_REPORT_FILTERS);
  const activeReport = REPORT_TABS.find((tab) => tab.id === activeTab) ?? REPORT_TABS[0];
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="reports-workspace">
      <div className="report-tabs" role="tablist" aria-label="Categorias de relatórios">
        {REPORT_TABS.map((tab) => (
          <button
            aria-controls={`report-panel-${tab.id}`}
            aria-selected={activeTab === tab.id}
            className="report-tabs__tab"
            id={`report-tab-${tab.id}`}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            role="tab"
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ReportFilterForm onApply={setFilters} />

      <ReportExportActions category={activeReport.id} filters={filters} />

      <Card
        aria-labelledby={`report-tab-${activeReport.id}`}
        className="report-panel"
        id={`report-panel-${activeReport.id}`}
        role="tabpanel"
      >
        <div className="report-panel__status">{activeFilterCount ? `${activeFilterCount} filtro${activeFilterCount > 1 ? "s" : ""} aplicado${activeFilterCount > 1 ? "s" : ""}` : "Visão consolidada"}</div>
        <h2>{activeReport.title}</h2>
        <p>{activeReport.description}</p>
        <div className="report-panel__empty">
          <strong>Selecione os filtros para gerar este relatório</strong>
          <span>A estrutura está pronta para receber os dados consolidados da API.</span>
        </div>
      </Card>
    </div>
  );
}
