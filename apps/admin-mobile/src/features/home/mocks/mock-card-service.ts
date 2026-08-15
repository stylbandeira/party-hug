import {
  mockCardScenarios,
  type MockCardScenario,
} from '@/features/home/mocks/mock-card-scenarios';
import type { CardService } from '@/features/home/services/card-service';

type MockCardServiceOptions = {
  delayMs?: number;
  scenario?: MockCardScenario;
};

export const DEFAULT_MOCK_CARD_SCENARIO: MockCardScenario = 'multiple-active';
export const DEFAULT_MOCK_NETWORK_DELAY_MS = 500;

function wait(delayMs: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, Math.max(delayMs, 0)));
}

export function createMockCardService({
  delayMs = DEFAULT_MOCK_NETWORK_DELAY_MS,
  scenario = DEFAULT_MOCK_CARD_SCENARIO,
}: MockCardServiceOptions = {}): CardService {
  const cards = mockCardScenarios[scenario];

  return {
    getCards: async () => {
      await wait(delayMs);
      return cards.map((card) => ({ ...card }));
    },
    selectCard: async (cardId) => {
      await wait(delayMs);
      if (!cards.some((card) => card.id === cardId)) {
        throw new Error('Consumption card not found.');
      }
    },
  };
}

export const mockCardService = createMockCardService();
