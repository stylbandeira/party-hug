import { EventCardsPage } from "@/features/consumption-cards/pages/event-cards-page";

export default async function Page({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <EventCardsPage eventId={eventId} />;
}
