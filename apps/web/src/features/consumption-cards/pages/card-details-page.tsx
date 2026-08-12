"use client";

import { Badge, Card, EmptyState, ErrorState, Loading, Table, type TableColumn } from "@/components/ui";
import { getCardPurchases } from "@/features/consumption-cards/get-card-purchases";
import { adminEventCardsRoute, APP_ROUTES } from "@/routes/app-routes";
import { consumptionCardClient } from "@/services/consumption-cards/consumption-card-client";
import type { CardMovementResponse, ConsumptionCardDetailsResponse, ConsumptionCardStatus } from "@/types/consumption-card";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const statusLabels: Record<ConsumptionCardStatus, string> = { active: "Ativo", blocked: "Bloqueado", closed: "Encerrado" };
const statusVariants: Record<ConsumptionCardStatus, "success" | "warning" | "primary"> = { active: "success", blocked: "warning", closed: "primary" };

const purchaseColumns: readonly TableColumn<CardMovementResponse>[] = [
  { key: "description", header: "Compra", render: (purchase) => purchase.description ?? "Consumo" },
  { key: "date", header: "Data e horário", render: (purchase) => dateTime.format(new Date(purchase.occurred_at)) },
  { key: "amount", header: "Valor", align: "right", render: (purchase) => currency.format(Number(purchase.amount)) },
];

export function CardDetailsPage({ cardId }: { cardId: string }) {
  const [card, setCard] = useState<ConsumptionCardDetailsResponse>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadCard = useCallback(async () => {
    setLoading(true);
    setError(false);
    try { setCard(await consumptionCardClient.show(cardId)); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, [cardId]);

  useEffect(() => {
    let mounted = true;
    void consumptionCardClient.show(cardId)
      .then((response) => { if (mounted) setCard(response); })
      .catch(() => { if (mounted) setError(true); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [cardId]);

  const purchases = card ? getCardPurchases(card.movements) : [];

  return <section className="admin-page card-details-page">
    <Link className="event-create-page__back" href={card ? adminEventCardsRoute(card.event_id) : APP_ROUTES.adminEvents}>← {card ? "Voltar para os cartões" : "Voltar para eventos"}</Link>
    {loading && <Loading label="Carregando cartão…" size="lg" />}
    {!loading && error && <ErrorState title="Cartão não encontrado" description="Não foi possível carregar os detalhes deste cartão." actionLabel="Tentar novamente" onAction={loadCard} />}
    {!loading && !error && card && <>
      <div className="admin-page__heading card-details-page__heading"><div><p className="eyebrow">{card.event.name}</p><h1>{card.code}</h1><p>Cartão de consumo de {card.holder.name}</p></div><Badge variant={statusVariants[card.status]}>{statusLabels[card.status]}</Badge></div>
      <div className="card-details-page__summary">
        <Card><span>Saldo disponível</span><strong>{currency.format(Number(card.credit_balance))}</strong></Card>
        <Card><span>Total consumido</span><strong>{currency.format(Number(card.amount_consumed))}</strong></Card>
        <Card data-emphasis={Number(card.amount_due) > 0}><span>Valor devido</span><strong>{currency.format(Number(card.amount_due))}</strong></Card>
      </div>
      <div className="card-details-page__info">
        <Card><h2>Cliente</h2><dl><div><dt>Nome</dt><dd>{card.holder.name}</dd></div><div><dt>E-mail</dt><dd>{card.holder.email}</dd></div><div><dt>CPF</dt><dd>{card.holder.cpf ?? "—"}</dd></div><div><dt>RG</dt><dd>{card.holder.rg ?? "—"}</dd></div><div><dt>Telefone</dt><dd>{card.holder.phone ?? "—"}</dd></div></dl></Card>
        <Card><h2>Identificadores</h2><dl><div><dt>Código</dt><dd>{card.code}</dd></div><div><dt>QR Code</dt><dd className="card-details-page__identifier">{card.qr_code}</dd></div></dl></Card>
      </div>
      <div className="card-details-page__purchases"><h2>Compras realizadas</h2>{purchases.length ? <Table caption="Histórico de compras" columns={purchaseColumns} rows={purchases} rowKey={(purchase) => purchase.id} /> : <EmptyState title="Nenhuma compra realizada" description="Este cartão ainda não possui registros de consumo." />}</div>
    </>}
  </section>;
}
