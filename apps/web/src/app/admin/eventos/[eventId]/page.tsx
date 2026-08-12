import { EventDetailsPage } from "@/features/events/pages/event-details-page";

export default async function EventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <EventDetailsPage eventId={eventId} />;
}
