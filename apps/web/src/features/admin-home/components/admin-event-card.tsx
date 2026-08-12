import { Badge, Card } from "@/components/ui";
import { adminEventDetailsRoute } from "@/routes/app-routes";
import type { EventResponse, EventStatus } from "@/types/event";
import Link from "next/link";

const statusLabels: Record<EventStatus, string> = {
  active: "Ativo",
  draft: "Rascunho",
  finished: "Finalizado",
  cancelled: "Cancelado",
};

const statusVariants: Record<EventStatus, "primary" | "success" | "warning" | "error"> = {
  active: "success",
  draft: "warning",
  finished: "primary",
  cancelled: "error",
};

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" });
const timeFormatter = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

export function AdminEventCard({ event }: { event: EventResponse }) {
  const startsAt = new Date(event.starts_at);
  const endsAt = new Date(event.ends_at);

  return (
    <Link className="admin-event-card-link" href={adminEventDetailsRoute(event.id)} aria-label={`Abrir detalhes de ${event.name}`}>
      <Card className="admin-event-card">
        {event.image_url && <div className="admin-event-card__image" role="img" aria-label={`Imagem do evento ${event.name}`} style={{ backgroundImage: `url(${JSON.stringify(event.image_url)})` }} />}
        <div className="admin-event-card__header">
          <span className="admin-event-card__mode">{event.payment_mode === "prepaid" ? "Pagamento antecipado" : "Pagamento posterior"}</span>
          <Badge variant={statusVariants[event.status]}>{statusLabels[event.status]}</Badge>
        </div>
        <h3>{event.name}</h3>
        <dl className="admin-event-card__dates">
          <div><dt>Data</dt><dd>{dateFormatter.format(startsAt)}</dd></div>
          <div><dt>Horário</dt><dd>{timeFormatter.format(startsAt)}</dd></div>
          <div className="admin-event-card__end"><dt>Término</dt><dd>{dateFormatter.format(endsAt)}, {timeFormatter.format(endsAt)}</dd></div>
        </dl>
        <span className="admin-event-card__action">Ver detalhes <span aria-hidden="true">→</span></span>
      </Card>
    </Link>
  );
}
