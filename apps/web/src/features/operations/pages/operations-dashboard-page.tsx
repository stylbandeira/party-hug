"use client";

import { Badge, Button, Card, DatePicker, EmptyState, ErrorState, Loading, Modal, Pagination, Search, Select, Table, type TableColumn } from "@/components/ui";
import { operationsClient } from "@/services/operations/operations-client";
import type { OperationalOrder, OperationsResponse, OperationStatus } from "@/types/operations";
import { useCallback, useEffect, useMemo, useState } from "react";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const statusLabels: Record<OperationStatus, string> = { pending_payment: "Aguardando", paid: "Pago", payment_failed: "Recusado", cancelled: "Cancelado", expired: "Expirado" };
const statusVariants: Record<OperationStatus, "neutral" | "success" | "error" | "warning"> = { pending_payment: "warning", paid: "success", payment_failed: "error", cancelled: "neutral", expired: "neutral" };

export function OperationsDashboardPage() {
  const [response, setResponse] = useState<OperationsResponse>();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [eventId, setEventId] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [status, setStatus] = useState<OperationStatus | "">("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<OperationalOrder>();

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { setResponse(await operationsClient.list({ page, dateFrom, dateTo, eventId, sellerId, status, search: debouncedSearch })); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, [dateFrom, dateTo, debouncedSearch, eventId, page, sellerId, status]);

  useEffect(() => { const timer = window.setTimeout(() => { setLoading(true); setError(false); setPage(1); setDebouncedSearch(search.trim().replace(/\s+/g, " ")); }, 350); return () => window.clearTimeout(timer); }, [search]);
  useEffect(() => {
    let mounted = true;
    void operationsClient.list({ page, dateFrom, dateTo, eventId, sellerId, status, search: debouncedSearch })
      .then((next) => { if (mounted) setResponse(next); })
      .catch(() => { if (mounted) setError(true); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [dateFrom, dateTo, debouncedSearch, eventId, page, sellerId, status]);
  const filter = (change: () => void) => { setLoading(true); setError(false); setPage(1); change(); };

  const columns = useMemo<readonly TableColumn<OperationalOrder>[]>(() => [
    { key: "id", header: "Pedido / transação", render: (order) => <div className="operations-id"><strong>{order.id}</strong>{order.transaction && <span>{order.transaction.id}</span>}</div> },
    { key: "event", header: "Evento", render: (order) => order.event.name },
    { key: "seller", header: "Vendedor", render: (order) => order.seller.name },
    { key: "date", header: "Data", render: (order) => dateTime.format(new Date(order.created_at)) },
    { key: "total", header: "Valor", align: "right", render: (order) => money.format(Number(order.total)) },
    { key: "status", header: "Status", align: "center", render: (order) => <Badge variant={statusVariants[order.status]}>{statusLabels[order.status]}</Badge> },
    { key: "action", header: "", align: "right", render: (order) => <Button size="sm" variant="ghost" onClick={() => setSelected(order)}>Detalhes</Button> },
  ], []);

  return <section className="admin-page operations-page">
    <div className="admin-page__heading"><p className="eyebrow">Suporte operacional</p><h1>Pedidos e pagamentos</h1><p>Investigue vendas, recusas e transações do estabelecimento.</p></div>
    <Card className="operations-filters">
      <Search label="Pedido ou transação" placeholder="Pesquisar identificador" value={search} onChange={(event) => setSearch(event.target.value)} onClear={() => setSearch("")} />
      <Select label="Evento" placeholder="Todos" value={eventId} options={(response?.filters.events ?? []).map((event) => ({ value: String(event.id), label: event.name }))} onChange={(event) => filter(() => setEventId(event.target.value))} />
      <Select label="Vendedor" placeholder="Todos" value={sellerId} options={(response?.filters.sellers ?? []).map((seller) => ({ value: String(seller.id), label: seller.name }))} onChange={(event) => filter(() => setSellerId(event.target.value))} />
      <Select label="Status" placeholder="Todos" value={status} options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))} onChange={(event) => filter(() => setStatus(event.target.value as OperationStatus | ""))} />
      <DatePicker label="De" value={dateFrom} max={dateTo || undefined} onChange={(event) => filter(() => setDateFrom(event.target.value))} />
      <DatePicker label="Até" value={dateTo} min={dateFrom || undefined} onChange={(event) => filter(() => setDateTo(event.target.value))} />
    </Card>
    {response && <div className="operations-kpis"><Card><span>Total vendido</span><strong>{money.format(Number(response.summary.total_sold))}</strong></Card><Card><span>Pedidos</span><strong>{response.summary.orders_count}</strong></Card><Card data-alert={response.summary.refused_payments > 0}><span>Pagamentos recusados</span><strong>{response.summary.refused_payments}</strong></Card></div>}
    {response && response.summary.by_seller.length > 0 && <Card className="operations-sellers"><h2>Vendas por vendedor</h2>{response.summary.by_seller.map((seller) => <div key={seller.seller_id}><span>{seller.seller_name}<small>{seller.orders_count} pedidos</small></span><strong>{money.format(Number(seller.total_sold))}</strong></div>)}</Card>}
    {loading && <Loading label="Carregando operações…" size="lg" />}
    {!loading && error && <ErrorState title="Não foi possível carregar as operações" description="A consulta pode ser tentada novamente sem alterar pagamentos." actionLabel="Tentar novamente" onAction={load} />}
    {!loading && !error && response?.data.length === 0 && <EmptyState title="Nenhuma operação encontrada" description="Não há pedidos para os filtros selecionados." />}
    {!loading && !error && response && response.data.length > 0 && <><Table caption="Pedidos e transações" columns={columns} rows={response.data} rowKey={(order) => order.id} /><Pagination page={response.meta.current_page} totalPages={response.meta.last_page} onPageChange={(next) => { setLoading(true); setError(false); setPage(next); }} /></>}
    <OperationDetails order={selected} onClose={() => setSelected(undefined)} />
  </section>;
}

function OperationDetails({ order, onClose }: { order?: OperationalOrder; onClose(): void }) {
  return <Modal open={Boolean(order)} title="Detalhes da operação" description={order ? `Pedido ${order.id}` : undefined} onClose={onClose} footer={<Button variant="secondary" onClick={onClose}>Fechar</Button>}>
    {order && <div className="operation-details"><dl><div><dt>Status</dt><dd>{statusLabels[order.status]}</dd></div><div><dt>Valor</dt><dd>{money.format(Number(order.total))}</dd></div><div><dt>Evento</dt><dd>{order.event.name}</dd></div><div><dt>Vendedor</dt><dd>{order.seller.name}</dd></div>{order.transaction && <><div><dt>Transação</dt><dd>{order.transaction.id}</dd></div><div><dt>Saldo / excedente</dt><dd>{money.format(Number(order.transaction.balance_used))} / {money.format(Number(order.transaction.excess_amount))}</dd></div></>}</dl>{order.failure && <div className="operation-details__failure" role="alert"><strong>Informação para suporte</strong><p>{order.failure.reason}</p><small>{dateTime.format(new Date(order.failure.occurred_at))}</small></div>}<h3>Itens do pedido</h3>{order.items.length ? order.items.map((item, index) => <div className="operation-details__item" key={`${item.name}-${index}`}><span>{item.quantity} × {item.name}</span><strong>{money.format(Number(item.total))}</strong></div>) : <p>Nenhum item disponível.</p>}</div>}
  </Modal>;
}
