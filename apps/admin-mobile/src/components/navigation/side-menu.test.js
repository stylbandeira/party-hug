const { describe, expect, it } = require('@jest/globals');

const { isMenuItemSelected } = require('./menu-selection');

describe('isMenuItemSelected', () => {
  it('selects an exact menu route', () => {
    expect(isMenuItemSelected('/profile', '/profile')).toBe(true);
  });

  it('keeps history selected on a details route', () => {
    expect(isMenuItemSelected('/history/event-1', '/history')).toBe(true);
  });

  it('does not select unrelated routes', () => {
    expect(isMenuItemSelected('/profile', '/history')).toBe(false);
  });
});
