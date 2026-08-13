import { EventTicketsPage } from "@/features/events/pages/event-tickets-page";

export default async function TicketsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <EventTicketsPage eventId={eventId} />;
}
