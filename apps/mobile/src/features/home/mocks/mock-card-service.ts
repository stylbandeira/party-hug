import { createConsumptionCard } from '@/features/home/models/consumption-card';
import type { CardService } from '@/features/home/services/card-service';

const cards = [
  createConsumptionCard({
    id: 'card-main',
    customerName: 'Pessoa de Teste',
    venueName: 'Party Hug Arena',
    eventName: 'Festival Party Hug',
    creditLimit: 200,
    consumedAmount: 185.5,
    qrCodeValue: 'party-hug://consumption-card/card-main',
    status: 'active',
  }),
  createConsumptionCard({
    id: 'card-events',
    customerName: 'Pessoa de Teste',
    venueName: 'Espaço Eventos',
    creditLimit: 50,
    consumedAmount: 72,
    qrCodeValue: 'party-hug://consumption-card/card-events',
    status: 'closed',
  }),
];

export const mockCardService: CardService = {
  getCards: async () => cards.map((card) => ({ ...card })),
  selectCard: async (cardId) => {
    if (!cards.some((card) => card.id === cardId)) throw new Error('Consumption card not found.');
  },
};
