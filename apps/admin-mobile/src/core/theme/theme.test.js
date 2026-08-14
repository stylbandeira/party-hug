const { describe, expect, it } = require('@jest/globals');

const { theme } = require('./theme');

function luminance(hexColor) {
  const channels = hexColor
    .slice(1)
    .match(/.{2}/g)
    .map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) =>
      channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground, background) {
  const foregroundLuminance = luminance(foreground);
  const backgroundLuminance = luminance(background);
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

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

  it('defines the initial supported mobile viewport range', () => {
    expect(theme.breakpoints.mobileMin).toBe(320);
    expect(theme.breakpoints.mobileMax).toBe(430);
    expect(theme.breakpoints.compact).toBeGreaterThanOrEqual(theme.breakpoints.mobileMin);
    expect(theme.breakpoints.compact).toBeLessThanOrEqual(theme.breakpoints.mobileMax);
  });

  it.each(['light', 'dark'])('keeps readable text contrast in the %s theme', (scheme) => {
    const colors = theme.colors[scheme];

    expect(contrast(colors.text, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.textSecondary, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.onPrimary, colors.buttonPrimary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.onSecondary, colors.buttonSecondary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.onError, colors.error)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.onDisabled, colors.buttonPrimaryDisabled)).toBeGreaterThanOrEqual(4.5);
  });

  it('exposes the complete semantic color system', () => {
    expect(theme.colors.light).toEqual(
      expect.objectContaining({
        background: expect.any(String),
        backgroundSecondary: expect.any(String),
        border: expect.any(String),
        buttonPrimary: expect.any(String),
        buttonPrimaryDisabled: expect.any(String),
        buttonPrimaryPressed: expect.any(String),
        buttonDanger: expect.any(String),
        buttonDangerDisabled: expect.any(String),
        buttonDangerPressed: expect.any(String),
        buttonSecondary: expect.any(String),
        buttonSecondaryDisabled: expect.any(String),
        buttonSecondaryPressed: expect.any(String),
        error: expect.any(String),
        icon: expect.any(String),
        iconMuted: expect.any(String),
        success: expect.any(String),
        surface: expect.any(String),
        text: expect.any(String),
        textSecondary: expect.any(String),
        warning: expect.any(String),
      }),
    );
  });
});
