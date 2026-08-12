"use client";

import { Badge, EmptyState, ErrorState, Loading, Pagination, Search, Table, type TableColumn } from "@/components/ui";
import { EventDashboardNav } from "@/features/events/components/event-dashboard-nav";
import { adminCardDetailsRoute, adminEventDetailsRoute } from "@/routes/app-routes";
import { consumptionCardClient } from "@/services/consumption-cards/consumption-card-client";
import type { ConsumptionCardResponse, ConsumptionCardStatus } from "@/types/consumption-card";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const statusLabels: Record<ConsumptionCardStatus, string> = { active: "Ativo", blocked: "Bloqueado", closed: "Encerrado" };
const statusVariants: Record<ConsumptionCardStatus, "success" | "warning" | "primary"> = { active: "success", blocked: "warning", closed: "primary" };

function formatCpf(value: string | null) {
  return value?.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4") ?? "—";
}

const columns: readonly TableColumn<ConsumptionCardResponse>[] = [
  { key: "holder", header: "Titular", render: (card) => <div className="event-cards-table__holder"><strong>{card.user.name}</strong><span>{formatCpf(card.user.cpf)}</span></div> },
  { key: "code", header: "Cartão", render: (card) => <code>{card.code}</code> },
  { key: "credit", header: "Crédito", align: "right", render: (card) => currency.format(Number(card.credit_balance)) },
  { key: "consumed", header: "Consumo", align: "right", render: (card) => currency.format(Number(card.amount_consumed)) },
  { key: "due", header: "A pagar", align: "right", render: (card) => currency.format(Number(card.amount_due)) },
  { key: "status", header: "Status", align: "center", render: (card) => <Badge variant={statusVariants[card.status]}>{statusLabels[card.status]}</Badge> },
  { key: "action", header: "", align: "right", render: (card) => <Link className="event-cards-table__action" href={adminCardDetailsRoute(card.id)}>Ver detalhes →</Link> },
];

export function EventCardsPage({ eventId }: { eventId: string }) {
  const [cards, setCards] = useState<ConsumptionCardResponse[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadCards = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await consumptionCardClient.listByEvent(eventId, page, debouncedSearch);
      setCards(response.data);
      setTotalPages(response.meta.last_page);
      setTotal(response.meta.total);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, eventId, page]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const normalizedSearch = search.trim();
      if (normalizedSearch === debouncedSearch) return;
      setPage(1);
      setLoading(true);
      setError(false);
      setDebouncedSearch(normalizedSearch);
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [debouncedSearch, search]);

  useEffect(() => {
    let mounted = true;
    void consumptionCardClient.listByEvent(eventId, page, debouncedSearch)
      .then((response) => {
        if (!mounted) return;
        setCards(response.data);
        setTotalPages(response.meta.last_page);
        setTotal(response.meta.total);
      })
      .catch(() => { if (mounted) setError(true); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [debouncedSearch, eventId, page]);

  const changePage = (nextPage: number) => {
    setLoading(true);
    setError(false);
    setPage(nextPage);
  };

  return <section className="admin-page event-cards-page">
    <Link className="event-create-page__back" href={adminEventDetailsRoute(eventId)}>← Voltar para o evento</Link>
    <EventDashboardNav eventId={eventId} />
    <div className="admin-page__heading"><p className="eyebrow">Evento · Cartões</p><h1>Cartões de consumo</h1><p>Consulte titulares e acompanhe o resumo financeiro dos cartões deste evento.</p></div>
    <div className="event-cards-page__search"><Search label="Pesquisar cartões" placeholder="Nome, CPF, RG, código ou QR Code" value={search} onChange={(event) => setSearch(event.target.value)} onClear={() => setSearch("")} /></div>
    {loading && <Loading label="Carregando cartões…" size="lg" />}
    {!loading && error && <ErrorState title="Não foi possível carregar os cartões" actionLabel="Tentar novamente" onAction={loadCards} />}
    {!loading && !error && cards.length === 0 && <EmptyState title={debouncedSearch ? "Nenhum resultado encontrado" : "Nenhum cartão encontrado"} description={debouncedSearch ? "Tente pesquisar usando outro nome, documento ou código." : "Este evento ainda não possui cartões de consumo."} />}
    {!loading && !error && cards.length > 0 && <>
      <p className="event-cards-page__count">{total} {total === 1 ? "cartão encontrado" : "cartões encontrados"}</p>
      <Table caption="Cartões vinculados ao evento" columns={columns} rows={cards} rowKey={(card) => card.id} />
      <Pagination page={page} totalPages={totalPages} onPageChange={changePage} />
    </>}
  </section>;
}
