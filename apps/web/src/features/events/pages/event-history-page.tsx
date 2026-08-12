"use client";

import { Badge, DatePicker, EmptyState, ErrorState, Loading, Pagination, Search, Select, Table, type TableColumn } from "@/components/ui";
import { historicalEventDetailsRoute } from "@/routes/app-routes";
import { eventClient } from "@/services/events/event-client";
import type { EventHistoryResponse, EventStatus } from "@/types/event";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" });
const statusLabels: Record<EventStatus, string> = { active: "Ativo", draft: "Rascunho", finished: "Finalizado", cancelled: "Cancelado" };
const statusVariants: Record<EventStatus, "success" | "warning" | "primary" | "error"> = { active: "success", draft: "warning", finished: "primary", cancelled: "error" };

const columns: readonly TableColumn<EventHistoryResponse>[] = [
  { key: "name", header: "Evento", render: (event) => <Link className="event-history__event" href={historicalEventDetailsRoute(event.id)}>{event.name}</Link> },
  { key: "date", header: "Data", render: (event) => date.format(new Date(event.starts_at)) },
  { key: "participants", header: "Participantes", align: "right", render: (event) => event.participants_count.toLocaleString("pt-BR") },
  { key: "revenue", header: "Faturamento", align: "right", render: (event) => currency.format(Number(event.revenue_amount)) },
  { key: "consumption", header: "Consumo", align: "right", render: (event) => currency.format(Number(event.consumption_amount)) },
  { key: "status", header: "Status", align: "center", render: (event) => <Badge variant={statusVariants[event.status]}>{statusLabels[event.status]}</Badge> },
];

export function EventHistoryPage() {
  const [events, setEvents] = useState<EventHistoryResponse[]>([]);
  const [name, setName] = useState("");
  const [debouncedName, setDebouncedName] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [status, setStatus] = useState<EventStatus | "">("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await eventClient.history({ page, name: debouncedName, dateFrom, dateTo, status });
      setEvents(response.data);
      setTotalPages(response.meta.last_page);
      setTotal(response.meta.total);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, debouncedName, page, status]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(1);
      setLoading(true);
      setError(false);
      setDebouncedName(name.trim().replace(/\s+/g, " "));
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [name]);

  useEffect(() => {
    let mounted = true;
    void eventClient.history({ page, name: debouncedName, dateFrom, dateTo, status })
      .then((response) => {
        if (!mounted) return;
        setEvents(response.data);
        setTotalPages(response.meta.last_page);
        setTotal(response.meta.total);
      })
      .catch(() => { if (mounted) setError(true); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [dateFrom, dateTo, debouncedName, page, status]);

  const changeFilter = (change: () => void) => { setPage(1); setLoading(true); setError(false); change(); };
  const changePage = (nextPage: number) => { setLoading(true); setError(false); setPage(nextPage); };

  return <section className="admin-page event-history">
    <div className="admin-page__heading"><p className="eyebrow">Eventos anteriores</p><h1>Histórico de Eventos</h1><p>Acompanhe público e resultados financeiros dos eventos encerrados.</p></div>
    <div className="event-history__filters">
      <Search label="Nome do evento" placeholder="Pesquisar evento" value={name} onChange={(event) => setName(event.target.value)} onClear={() => setName("")} />
      <DatePicker label="De" value={dateFrom} max={dateTo || undefined} onChange={(event) => changeFilter(() => setDateFrom(event.target.value))} />
      <DatePicker label="Até" value={dateTo} min={dateFrom || undefined} onChange={(event) => changeFilter(() => setDateTo(event.target.value))} />
      <Select label="Status" placeholder="Todos" value={status} options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))} onChange={(event) => changeFilter(() => setStatus(event.target.value as EventStatus | ""))} />
    </div>
    {loading && <Loading label="Carregando histórico…" size="lg" />}
    {!loading && error && <ErrorState title="Não foi possível carregar o histórico" description="Verifique a conexão e tente novamente." actionLabel="Tentar novamente" onAction={loadHistory} />}
    {!loading && !error && events.length === 0 && <EmptyState title="Nenhum evento encontrado" description="Não há eventos encerrados para os filtros selecionados." />}
    {!loading && !error && events.length > 0 && <>
      <p className="event-history__count">{total} {total === 1 ? "evento encontrado" : "eventos encontrados"}</p>
      <Table caption="Histórico de eventos" columns={columns} rows={events} rowKey={(event) => event.id} />
      <Pagination page={page} totalPages={totalPages} onPageChange={changePage} />
    </>}
  </section>;
}
