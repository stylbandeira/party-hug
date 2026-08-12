import Link from "next/link";
import { CreateEventForm } from "../components/create-event-form";
import { APP_ROUTES } from "@/routes/app-routes";

export function CreateEventPage() {
  return (
    <section className="admin-page event-create-page">
      <Link className="event-create-page__back" href={APP_ROUTES.adminEvents}>← Voltar para eventos</Link>
      <div className="admin-page__heading">
        <p className="eyebrow">Gestão de eventos</p>
        <h1>Novo evento</h1>
        <p>Defina quando o evento acontecerá e como o consumo será cobrado.</p>
      </div>
      <div className="event-form-card"><CreateEventForm /></div>
    </section>
  );
}
