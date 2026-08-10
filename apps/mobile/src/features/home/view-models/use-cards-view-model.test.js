const { describe, expect, it, jest } = require('@jest/globals');

const { createMockCardService } = require('@/features/home/mocks/mock-card-service');
const { mockCardScenarios } = require('@/features/home/mocks/mock-card-scenarios');
const { deriveHomeCardState, loadCardsState } = require('./use-cards-view-model');

function createSelectionService(savedCardId) {
  return {
    clear: jest.fn(async () => undefined),
    getSelectedCardId: jest.fn(async () => savedCardId),
    select: jest.fn(async () => undefined),
  };
}

describe('cards view model state', () => {
  it('restores the last selected active card', async () => {
    const selection = createSelectionService('multiple-active-equal-card');
    const state = await loadCardsState(
      createMockCardService({ delayMs: 0, scenario: 'multiple-active' }),
      selection,
    );

    expect(state.selectedCardId).toBe('multiple-active-equal-card');
    expect(selection.select).not.toHaveBeenCalled();
  });

  it('falls back to and persists the first active card when the saved card is missing', async () => {
    const selection = createSelectionService('removed-card');
    const state = await loadCardsState(
      createMockCardService({ delayMs: 0, scenario: 'multiple-active' }),
      selection,
    );

    expect(state.selectedCardId).toBe('multiple-active-below-card');
    expect(selection.select).toHaveBeenCalledWith('multiple-active-below-card');
  });

  it('exposes an empty state and clears stale selection when there are no active cards', async () => {
    const selection = createSelectionService('removed-card');
    const state = await loadCardsState(
      createMockCardService({ delayMs: 0, scenario: 'no-active' }),
      selection,
    );

    expect(state).toEqual({ cards: [], selectedCardId: undefined });
    expect(selection.clear).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['multiple-active-below-card', { amountToPay: 0, availableCredit: 14.5, consumedAmount: 185.5 }],
    ['multiple-active-equal-card', { amountToPay: 0, availableCredit: 0, consumedAmount: 100 }],
    ['multiple-active-above-card', { amountToPay: 22, availableCredit: 0, consumedAmount: 72 }],
  ])('updates the financial summary when %s becomes selected', (selectedCardId, expectedSummary) => {
    const state = deriveHomeCardState(mockCardScenarios['multiple-active'], selectedCardId);

    expect(state.selectedCard.id).toBe(selectedCardId);
    expect(state.summary).toEqual(expectedSummary);
    expect(state.hasAmountToPay).toBe(expectedSummary.amountToPay > 0);
  });
});
