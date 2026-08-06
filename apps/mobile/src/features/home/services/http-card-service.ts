import { apiFetch } from '@/core/api/api-client';
import {
  normalizeConsumptionCard,
  type ConsumptionCard,
} from '@/features/home/models/consumption-card';
import type { CardService } from '@/features/home/services/card-service';

export class HttpCardService implements CardService {
  async getCards() {
    const cards = await apiFetch<ConsumptionCard[]>('/cards');
    return cards.map(normalizeConsumptionCard);
  }

  async selectCard(cardId: string) {
    await apiFetch(`/cards/${encodeURIComponent(cardId)}/select`, { method: 'POST' });
  }
}
