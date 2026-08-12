import { EventDetailsPage } from "@/features/events/pages/event-details-page";
import { APP_ROUTES } from "@/routes/app-routes";

export default async function HistoricalEventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;

  return <EventDetailsPage eventId={eventId} backHref={APP_ROUTES.adminHistory} backLabel="Voltar para o histórico" />;
}
