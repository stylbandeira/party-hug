import { apiFetch } from '@/core/api/api-client';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';
import type { CardService } from '@/features/home/services/card-service';

export class HttpCardService implements CardService {
  getCards() {
    return apiFetch<ConsumptionCard[]>('/cards');
  }

  async selectCard(cardId: string) {
    await apiFetch(`/cards/${encodeURIComponent(cardId)}/select`, { method: 'POST' });
  }
}
