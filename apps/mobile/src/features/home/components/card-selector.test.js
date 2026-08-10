const { describe, expect, it } = require('@jest/globals');

const {
  getCardCarouselLayout,
  getCardDepthStyle,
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

  it('places inactive cards behind the selected card', () => {
    expect(getCardDepthStyle(true)).toEqual({
      opacity: 1,
      transform: [{ scale: 1 }, { translateY: 0 }],
      zIndex: 2,
    });
    expect(getCardDepthStyle(false)).toEqual({
      opacity: 0.62,
      transform: [{ scale: 0.94 }, { translateY: 8 }],
      zIndex: 1,
    });
  });
});
