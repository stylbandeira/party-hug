const { describe, expect, it } = require('@jest/globals');

const { getCardCarouselLayout, getCardIndexForOffset } = require('./card-selector');

describe('card carousel layout', () => {
  it('reserves visible space for the next card on a compact screen', () => {
    expect(getCardCarouselLayout(320)).toEqual({ cardWidth: 264, snapInterval: 272 });
  });

  it('selects the nearest card after a horizontal gesture', () => {
    expect(getCardIndexForOffset(280, 272, 3)).toBe(1);
    expect(getCardIndexForOffset(560, 272, 3)).toBe(2);
  });

  it('keeps the selected index inside the mocked card collection', () => {
    expect(getCardIndexForOffset(2000, 272, 3)).toBe(2);
    expect(getCardIndexForOffset(-100, 272, 3)).toBe(0);
  });
});
