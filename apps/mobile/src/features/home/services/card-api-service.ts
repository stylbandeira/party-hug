import type { ApiClient } from '@/core/http/api-client';
import type {
  ActivateCardResponse,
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
    const cards = await this.client.request<CardsResponse>(API_ENDPOINTS.cards.list);
    return cards.map(normalizeConsumptionCard);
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
