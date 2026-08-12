import { EmptyState } from "@/components/ui";
import { EventDashboardNav } from "@/features/events/components/event-dashboard-nav";
import { APP_ROUTES } from "@/routes/app-routes";
import Link from "next/link";

export default async function EventReportsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <section className="admin-page event-dashboard-section"><Link className="event-create-page__back" href={APP_ROUTES.adminEvents}>← Voltar para eventos</Link><EventDashboardNav eventId={eventId} /><div className="admin-page__heading"><p className="eyebrow">Evento · Relatórios</p><h1>Relatórios</h1><p>Exportações e análises detalhadas deste evento.</p></div><EmptyState title="Relatórios em preparação" description="Os indicadores do resumo, vendas e ingressos já estão disponíveis nas respectivas seções." /></section>;
}
