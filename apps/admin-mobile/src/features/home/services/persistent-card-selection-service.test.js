const { describe, expect, it, jest } = require('@jest/globals');

const {
  createPersistentCardSelectionService,
} = require('./persistent-card-selection-service');

function createStorage(initialValue = null) {
  let value = initialValue;
  return {
    get: jest.fn(async () => value),
    remove: jest.fn(async () => {
      value = null;
    }),
    set: jest.fn(async (_key, nextValue) => {
      value = nextValue;
    }),
  };
}

describe('persistent card selection service', () => {
  it('persists and restores the selected card', async () => {
    const service = createPersistentCardSelectionService(createStorage());
    await service.select('card-2');
    await expect(service.getSelectedCardId()).resolves.toBe('card-2');
  });

  it('clears the selected card', async () => {
    const service = createPersistentCardSelectionService(createStorage('card-2'));
    await service.clear();
    await expect(service.getSelectedCardId()).resolves.toBeUndefined();
  });
});
