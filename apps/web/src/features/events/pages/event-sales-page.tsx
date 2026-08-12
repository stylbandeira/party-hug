"use client";

import { EmptyState, ErrorState, Loading, Table, type TableColumn } from "@/components/ui";
import { EventDashboardNav } from "@/features/events/components/event-dashboard-nav";
import { APP_ROUTES } from "@/routes/app-routes";
import { eventClient } from "@/services/events/event-client";
import type { ProductSalesSummaryResponse } from "@/types/event";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const columns: readonly TableColumn<ProductSalesSummaryResponse>[] = [
  { key: "product", header: "Produto", render: (row) => row.product_name },
  { key: "quantity", header: "Quantidade", align: "right", render: (row) => row.quantity.toLocaleString("pt-BR") },
  { key: "average", header: "Valor unitário médio", align: "right", render: (row) => currency.format(Number(row.average_unit_price)) },
  { key: "amount", header: "Faturamento", align: "right", render: (row) => currency.format(Number(row.amount)) },
];

export function EventSalesPage({ eventId }: { eventId: string }) {
  const [rows, setRows] = useState<ProductSalesSummaryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = useCallback(async () => { setLoading(true); setError(false); try { setRows(await eventClient.salesSummary(eventId)); } catch { setError(true); } finally { setLoading(false); } }, [eventId]);
  useEffect(() => { let mounted = true; void eventClient.salesSummary(eventId).then((data) => { if (mounted) setRows(data); }).catch(() => { if (mounted) setError(true); }).finally(() => { if (mounted) setLoading(false); }); return () => { mounted = false; }; }, [eventId]);
  return <section className="admin-page event-dashboard-section"><Link className="event-create-page__back" href={APP_ROUTES.adminEvents}>← Voltar para eventos</Link><EventDashboardNav eventId={eventId} /><div className="admin-page__heading"><p className="eyebrow">Evento · Vendas</p><h1>Vendas por produto</h1><p>Quantidade e valor consumido agrupados por produto.</p></div>{loading && <Loading label="Carregando vendas…" size="lg" />}{!loading && error && <ErrorState title="Não foi possível carregar as vendas" actionLabel="Tentar novamente" onAction={load} />}{!loading && !error && !rows.length && <EmptyState title="Nenhuma venda registrada" />}{!loading && !error && rows.length > 0 && <Table caption="Vendas do evento" columns={columns} rows={rows} rowKey={(row) => row.product_id} />}</section>;
}
