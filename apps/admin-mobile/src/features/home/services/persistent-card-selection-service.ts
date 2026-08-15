import type { KeyValueStorage } from '@/core/storage/key-value-storage';
import type { CardSelectionService } from '@/features/home/services/card-selection-service';

const SELECTED_CARD_STORAGE_KEY = 'party-hug.selected-consumption-card';

export function createPersistentCardSelectionService(
  storage: KeyValueStorage,
): CardSelectionService {
  return {
    clear: () => storage.remove(SELECTED_CARD_STORAGE_KEY),
    async getSelectedCardId() {
      const cardId = await storage.get(SELECTED_CARD_STORAGE_KEY);
      return cardId || undefined;
    },
    select: (cardId) => storage.set(SELECTED_CARD_STORAGE_KEY, cardId),
  };
}
