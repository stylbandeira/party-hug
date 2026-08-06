const { describe, expect, it } = require('@jest/globals');

const { theme } = require('./theme');

describe('theme tokens', () => {
  it('keeps light and dark palettes semantically equivalent', () => {
    expect(Object.keys(theme.colors.light).sort()).toEqual(Object.keys(theme.colors.dark).sort());
  });

  it('provides every shared token category', () => {
    expect(theme).toEqual(
      expect.objectContaining({
        borderRadius: expect.any(Object),
        colors: expect.any(Object),
        shadows: expect.any(Object),
        sizes: expect.any(Object),
        spacing: expect.any(Object),
        typography: expect.any(Object),
      }),
    );
  });
});
