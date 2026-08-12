import { Badge, Card } from "@/components/ui";
import type { EventResponse, EventStatus } from "@/types/event";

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

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" });

export function AdminEventCard({ event }: { event: EventResponse }) {
  return (
    <Card className="admin-event-card">
      <div className="admin-event-card__header">
        <span className="admin-event-card__mode">{event.payment_mode === "prepaid" ? "Pagamento antecipado" : "Pagamento posterior"}</span>
        <Badge variant={statusVariants[event.status]}>{statusLabels[event.status]}</Badge>
      </div>
      <h3>{event.name}</h3>
      <dl className="admin-event-card__dates">
        <div><dt>Início</dt><dd>{dateFormatter.format(new Date(event.starts_at))}</dd></div>
        <div><dt>Término</dt><dd>{dateFormatter.format(new Date(event.ends_at))}</dd></div>
      </dl>
    </Card>
  );
}
