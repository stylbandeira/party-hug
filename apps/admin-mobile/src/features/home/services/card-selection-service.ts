export interface CardSelectionService {
  clear(): Promise<void>;
  getSelectedCardId(): Promise<string | undefined>;
  select(cardId: string): Promise<void>;
}
