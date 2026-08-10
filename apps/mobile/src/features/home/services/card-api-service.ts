import type { ApiClient } from '@/core/http/api-client';
import { API_ROUTES } from '@/core/http/api-routes';
import {
  normalizeConsumptionCard,
  type ConsumptionCard,
} from '@/features/home/models/consumption-card';
import type { CardService } from '@/features/home/services/card-service';

/** Prepared for future integration; intentionally not registered in dependencies.ts. */
export class CardApiService implements CardService {
  constructor(private readonly client: ApiClient) {}

  async getCards() {
    const cards = await this.client.request<ConsumptionCard[]>(API_ROUTES.cards.list);
    return cards.map(normalizeConsumptionCard);
  }

  selectCard(cardId: string) {
    return this.client.request<void>(API_ROUTES.cards.select(cardId), { method: 'POST' });
  }
}
