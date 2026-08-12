import type { EventResponse } from "@/types/event";
import { AdminEventCard } from "./admin-event-card";

type AdminEventSectionProps = {
  title: string;
  description: string;
  emptyMessage: string;
  events: EventResponse[];
};

export function AdminEventSection({ title, description, emptyMessage, events }: AdminEventSectionProps) {
  return (
    <section className="admin-event-section">
      <div className="admin-event-section__heading">
        <div><h2>{title}</h2><p>{description}</p></div>
        <span>{events.length} {events.length === 1 ? "evento" : "eventos"}</span>
      </div>
      {events.length > 0
        ? <div className="admin-event-grid">{events.map((event) => <AdminEventCard event={event} key={event.id} />)}</div>
        : <div className="admin-event-section__empty"><p>{emptyMessage}</p></div>}
    </section>
  );
}
