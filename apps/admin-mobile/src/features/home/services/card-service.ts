import type { ConsumptionCard } from '@/features/home/models/consumption-card';

export interface CardService {
  getCards(): Promise<ConsumptionCard[]>;
  selectCard(cardId: string): Promise<void>;
}
