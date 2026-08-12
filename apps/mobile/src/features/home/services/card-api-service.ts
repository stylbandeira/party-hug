import type { ApiClient } from '@/core/http/api-client';
import type {
  ActivateCardResponse,
  ApiConsumptionCard,
  CardsResponse,
  CardSummaryResponse,
} from '@/core/http/api-contracts';
import { API_ENDPOINTS } from '@/core/http/api-routes';
import { normalizeConsumptionCard } from '@/features/home/models/consumption-card';
import type { CardService } from '@/features/home/services/card-service';

/** Prepared for future integration; intentionally not registered in dependencies.ts. */
export class CardApiService implements CardService {
  constructor(private readonly client: ApiClient) {}

  async getCards() {
    const response = await this.client.request<CardsResponse>(API_ENDPOINTS.cards.listMine);
    return response.data.map(mapApiConsumptionCard);
  }

  selectCard(cardId: string) {
    return this.client.request<ActivateCardResponse>(API_ENDPOINTS.cards.activate(cardId), {
      method: 'PUT',
    });
  }

  getSummary(cardId: string) {
    return this.client.request<CardSummaryResponse>(API_ENDPOINTS.cards.summary(cardId));
  }
}

function mapApiConsumptionCard(card: ApiConsumptionCard) {
  return normalizeConsumptionCard({
    id: String(card.id),
    customerName: card.user.name,
    eventId: String(card.event_id),
    venueName: card.event.venue_name,
    eventName: card.event.name,
    creditLimit:
      Number(card.credit_balance) +
      Number(card.amount_consumed) -
      Number(card.amount_due),
    consumedAmount: Number(card.amount_consumed),
    amountToPay: Number(card.amount_due),
    qrCodeValue: card.qr_code,
    status: card.status,
  });
}
