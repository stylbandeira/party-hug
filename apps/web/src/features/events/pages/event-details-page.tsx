"use client";

import { Badge, Button, Card, ConfirmDialog, ErrorState, Loading } from "@/components/ui";
import { adminEventCardsRoute, APP_ROUTES } from "@/routes/app-routes";
import { eventClient } from "@/services/events/event-client";
import type { EventResponse, EventStatus } from "@/types/event";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const statusLabels: Record<EventStatus, string> = { active: "Ativo", draft: "Rascunho", finished: "Finalizado", cancelled: "Cancelado" };
const statusVariants: Record<EventStatus, "primary" | "success" | "warning" | "error"> = { active: "success", draft: "warning", finished: "primary", cancelled: "error" };
const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short" });

export function EventDetailsPage({ eventId, backHref = APP_ROUTES.admin, backLabel = "Voltar para Home" }: { eventId: string; backHref?: string; backLabel?: string }) {
  const router = useRouter();
  const [event, setEvent] = useState<EventResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();

  const deleteEvent = async () => {
    setDeleting(true);
    setDeleteError(undefined);
    try {
      await eventClient.delete(eventId);
      router.replace(APP_ROUTES.adminEvents);
      router.refresh();
    } catch (caught) {
      setDeleteError(caught instanceof Error ? caught.message : "Não foi possível excluir o evento.");
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError(false);
    try { setEvent(await eventClient.show(eventId)); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, [eventId]);

  useEffect(() => {
    let mounted = true;
    void eventClient.show(eventId)
      .then((loadedEvent) => { if (mounted) setEvent(loadedEvent); })
      .catch(() => { if (mounted) setError(true); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [eventId]);

  return (
    <section className="admin-page event-details-page">
      <Link className="event-create-page__back" href={backHref}>← {backLabel}</Link>
      {loading && <Loading label="Carregando evento…" size="lg" />}
      {!loading && error && <ErrorState title="Evento não encontrado" description="Não foi possível carregar os detalhes deste evento." actionLabel="Tentar novamente" onAction={loadEvent} />}
      {!loading && !error && event && <>
        <div className="admin-page__heading event-details-page__heading">
          <div><p className="eyebrow">Detalhes do evento</p><h1>{event.name}</h1></div>
          <div className="event-details-page__actions"><Badge variant={statusVariants[event.status]}>{statusLabels[event.status]}</Badge><Link className="ui-button" data-variant="secondary" data-size="md" href={adminEventCardsRoute(event.id)}>Cartões</Link><Button variant="danger" onClick={() => setConfirmDelete(true)}>Excluir evento</Button></div>
        </div>
        {deleteError && <p className="ui-field__error" role="alert">{deleteError}</p>}
        <Card className="event-details-card">
          {(event.cover_image_url ?? event.image_url) && <div className="event-details-card__image" role="img" aria-label={`Capa do evento ${event.name}`} style={{ backgroundImage: `url(${JSON.stringify(event.cover_image_url ?? event.image_url)})` }} />}
          <dl>
            <div><dt>Início</dt><dd>{dateTimeFormatter.format(new Date(event.starts_at))}</dd></div>
            <div><dt>Término</dt><dd>{dateTimeFormatter.format(new Date(event.ends_at))}</dd></div>
            <div><dt>Modalidade</dt><dd>{event.payment_mode === "prepaid" ? "Pagamento antecipado" : "Pagamento posterior"}</dd></div>
            <div><dt>Status</dt><dd>{statusLabels[event.status]}</dd></div>
          </dl>
        </Card>
        <ConfirmDialog open={confirmDelete} title="Excluir evento?" description={`O evento “${event.name}”, seus ingressos e suas imagens serão excluídos permanentemente.`} confirmLabel="Excluir evento" danger loading={deleting} onClose={() => setConfirmDelete(false)} onConfirm={() => void deleteEvent()} />
      </>}
    </section>
  );
}
