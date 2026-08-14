import {
  createConsumptionCard,
  type ConsumptionCard,
  type ConsumptionCardInput,
} from '@/features/home/models/consumption-card';

export type MockCardScenario =
  | 'one-active'
  | 'multiple-active'
  | 'below-credit'
  | 'equal-credit'
  | 'above-credit'
  | 'no-active';

function card(input: ConsumptionCardInput) {
  return createConsumptionCard(input);
}

export const mockCardScenarios: Record<MockCardScenario, readonly ConsumptionCard[]> = {
  'one-active': [
    card({
      id: 'one-active-card',
      customerName: 'Ana Silva',
      eventId: 'event-one-active',
      venueName: 'Party Hug Arena',
      eventName: 'Festival Party Hug',
      creditLimit: 200,
      consumedAmount: 85,
      qrCodeValue: 'party-hug://consumption-card/one-active-card',
      status: 'active',
    }),
  ],
  'multiple-active': [
    card({
      id: 'multiple-active-below-card',
      customerName: 'Ana Silva',
      eventId: 'event-party-hug-festival',
      venueName: 'Party Hug Arena',
      eventName: 'Festival Party Hug',
      creditLimit: 200,
      consumedAmount: 185.5,
      qrCodeValue: 'party-hug://consumption-card/multiple-active-below-card',
      status: 'active',
    }),
    card({
      id: 'multiple-active-equal-card',
      customerName: 'Ana Silva',
      eventId: 'event-espaco-eventos',
      venueName: 'Espaço Eventos',
      creditLimit: 100,
      consumedAmount: 100,
      qrCodeValue: 'party-hug://consumption-card/multiple-active-equal-card',
      status: 'active',
    }),
    card({
      id: 'multiple-active-above-card',
      customerName: 'Ana Silva',
      eventId: 'event-clube-party-hug',
      venueName: 'Clube Party Hug',
      creditLimit: 50,
      consumedAmount: 72,
      qrCodeValue: 'party-hug://consumption-card/multiple-active-above-card',
      status: 'active',
    }),
  ],
  'below-credit': [
    card({
      id: 'below-credit-card',
      customerName: 'Bruno Costa',
      eventId: 'event-arena-recife',
      venueName: 'Arena Recife',
      creditLimit: 150,
      consumedAmount: 75,
      qrCodeValue: 'party-hug://consumption-card/below-credit-card',
      status: 'active',
    }),
  ],
  'equal-credit': [
    card({
      id: 'equal-credit-card',
      customerName: 'Carla Lima',
      eventId: 'event-marco-zero',
      venueName: 'Marco Zero',
      creditLimit: 120,
      consumedAmount: 120,
      qrCodeValue: 'party-hug://consumption-card/equal-credit-card',
      status: 'active',
    }),
  ],
  'above-credit': [
    card({
      id: 'above-credit-card',
      customerName: 'Diego Souza',
      eventId: 'event-classic-hall',
      venueName: 'Classic Hall',
      creditLimit: 100,
      consumedAmount: 135.5,
      qrCodeValue: 'party-hug://consumption-card/above-credit-card',
      status: 'active',
    }),
  ],
  'no-active': [
    card({
      id: 'no-active-closed-card',
      customerName: 'Elisa Rocha',
      eventId: 'event-encerrado',
      venueName: 'Centro de Eventos',
      eventName: 'Evento encerrado',
      creditLimit: 100,
      consumedAmount: 40,
      qrCodeValue: 'party-hug://consumption-card/no-active-closed-card',
      status: 'closed',
    }),
  ],
};
