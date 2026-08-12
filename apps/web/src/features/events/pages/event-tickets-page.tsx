"use client";

import { EmptyState, ErrorState, Loading, Table, type TableColumn } from "@/components/ui";
import { EventDashboardNav } from "@/features/events/components/event-dashboard-nav";
import { APP_ROUTES } from "@/routes/app-routes";
import { eventClient } from "@/services/events/event-client";
import type { TicketSalesSummaryResponse } from "@/types/event";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const columns: readonly TableColumn<TicketSalesSummaryResponse>[] = [
  { key: "type", header: "Tipo", render: (row) => row.ticket_type }, { key: "batch", header: "Lote", render: (row) => row.ticket_batch },
  { key: "quantity", header: "Quantidade", align: "right", render: (row) => row.quantity.toLocaleString("pt-BR") }, { key: "revenue", header: "Faturamento", align: "right", render: (row) => currency.format(Number(row.revenue)) },
  { key: "credit", header: "Crédito concedido", align: "right", render: (row) => currency.format(Number(row.credit_granted)) },
];

export function EventTicketsPage({ eventId }: { eventId: string }) {
  const [rows, setRows] = useState<TicketSalesSummaryResponse[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(false);
  const load = useCallback(async () => { setLoading(true); setError(false); try { setRows(await eventClient.ticketSummary(eventId)); } catch { setError(true); } finally { setLoading(false); } }, [eventId]);
  useEffect(() => { let mounted = true; void eventClient.ticketSummary(eventId).then((data) => { if (mounted) setRows(data); }).catch(() => { if (mounted) setError(true); }).finally(() => { if (mounted) setLoading(false); }); return () => { mounted = false; }; }, [eventId]);
  return <section className="admin-page event-dashboard-section"><Link className="event-create-page__back" href={APP_ROUTES.adminEvents}>← Voltar para eventos</Link><EventDashboardNav eventId={eventId} /><div className="admin-page__heading"><p className="eyebrow">Evento · Ingressos</p><h1>Resumo de ingressos</h1><p>Resultados por tipo e lote configurado.</p></div>{loading && <Loading label="Carregando ingressos…" size="lg" />}{!loading && error && <ErrorState title="Não foi possível carregar os ingressos" actionLabel="Tentar novamente" onAction={load} />}{!loading && !error && !rows.length && <EmptyState title="Nenhum lote configurado" />}{!loading && !error && rows.length > 0 && <Table caption="Ingressos do evento" columns={columns} rows={rows} rowKey={(row) => row.ticket_batch_id} />}</section>;
}
