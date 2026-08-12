import { CardDetailsPage } from "@/features/consumption-cards/pages/card-details-page";

export default async function Page({ params }: { params: Promise<{ cardId: string }> }) {
  const { cardId } = await params;
  return <CardDetailsPage cardId={cardId} />;
}
