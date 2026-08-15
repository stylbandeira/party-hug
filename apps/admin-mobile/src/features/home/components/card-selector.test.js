const { describe, expect, it } = require('@jest/globals');

const {
  CARD_DEPTH,
  getCardCarouselLayout,
  getCardIndexForOffset,
} = require('./card-selector');

describe('card carousel layout', () => {
  it('reserves visible space for the next card on a compact screen', () => {
    expect(getCardCarouselLayout(320)).toEqual({ cardWidth: 264, snapInterval: 256 });
  });

  it('selects the nearest card after a horizontal gesture', () => {
    expect(getCardIndexForOffset(264, 256, 3)).toBe(1);
    expect(getCardIndexForOffset(520, 256, 3)).toBe(2);
  });

  it('keeps the selected index inside the mocked card collection', () => {
    expect(getCardIndexForOffset(2000, 256, 3)).toBe(2);
    expect(getCardIndexForOffset(-100, 256, 3)).toBe(0);
  });

  it('defines the continuous inactive-card animation targets', () => {
    expect(CARD_DEPTH).toEqual({
      inactiveOpacity: 0.62,
      inactiveScale: 0.94,
      inactiveTranslateY: 8,
    });
  });
});
