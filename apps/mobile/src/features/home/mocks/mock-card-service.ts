import type { ConsumptionCard } from '@/features/home/models/consumption-card';
import type { CardService } from '@/features/home/services/card-service';

let cards: ConsumptionCard[] = [
  {
    id: 'card-main',
    title: 'Cartão principal',
    balanceInCents: 18550,
    lastFourDigits: '4242',
    selected: true,
  },
  {
    id: 'card-events',
    title: 'Eventos',
    balanceInCents: 7200,
    lastFourDigits: '2026',
    selected: false,
  },
];

export const mockCardService: CardService = {
  getCards: async () => cards.map((card) => ({ ...card })),
  selectCard: async (cardId) => {
    cards = cards.map((card) => ({ ...card, selected: card.id === cardId }));
  },
};
