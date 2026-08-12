import Link from "next/link";
import { APP_ROUTES } from "@/routes/app-routes";

export default function EventsPage() {
  return (
    <section className="admin-page">
      <div className="admin-page__heading admin-page__heading--action">
        <div><p className="eyebrow">Gestão</p><h1>Eventos</h1><p>Crie, organize e acompanhe seus eventos.</p></div>
        <Link className="ui-button" data-variant="primary" data-size="md" href={APP_ROUTES.adminNewEvent}>Novo evento</Link>
      </div>
      <div className="admin-placeholder"><span>Em preparação</span><h2>Eventos</h2><p>A listagem de eventos será disponibilizada nesta área.</p></div>
    </section>
  );
}
