import { EventSalesPage } from "@/features/events/pages/event-sales-page";

export default async function SalesPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <EventSalesPage eventId={eventId} />;
}
