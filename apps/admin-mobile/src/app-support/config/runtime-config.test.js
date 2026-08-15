const { describe, expect, it } = require('@jest/globals');

const { resolveRuntimeConfig, RuntimeConfigError } = require('./runtime-config');

describe('runtime data source configuration', () => {
  it('starts development in mock mode by default', () => {
    expect(resolveRuntimeConfig({})).toEqual({ dataSource: 'mock' });
    expect(resolveRuntimeConfig({ EXPO_PUBLIC_DATA_SOURCE: 'mock' })).toEqual({
      dataSource: 'mock',
    });
  });

  it('rejects unsupported data sources instead of falling back to mocks', () => {
    expect(() => resolveRuntimeConfig({ EXPO_PUBLIC_DATA_SOURCE: 'hybrid' })).toThrow(
      new RuntimeConfigError(
        'Invalid EXPO_PUBLIC_DATA_SOURCE: "hybrid". Expected "mock" or "api".',
      ),
    );
  });

  it('rejects API mode without a configured base URL', () => {
    expect(() => resolveRuntimeConfig({ EXPO_PUBLIC_DATA_SOURCE: 'api' })).toThrow(
      'EXPO_PUBLIC_API_URL is required when EXPO_PUBLIC_DATA_SOURCE=api.',
    );
  });

  it('rejects malformed API URLs explicitly', () => {
    expect(() =>
      resolveRuntimeConfig({
        EXPO_PUBLIC_API_URL: 'partyhug-api',
        EXPO_PUBLIC_DATA_SOURCE: 'api',
      }),
    ).toThrow('Invalid EXPO_PUBLIC_API_URL');
  });

  it('accepts valid API configuration now that authentication integration is enabled', () => {
    expect(
      resolveRuntimeConfig({
        EXPO_PUBLIC_API_URL: 'https://api.partyhug.test/v1',
        EXPO_PUBLIC_DATA_SOURCE: 'api',
      }),
    ).toEqual({ apiBaseUrl: 'https://api.partyhug.test/v1', dataSource: 'api' });
  });

  it('returns only API configuration when future integration is explicitly enabled', () => {
    expect(
      resolveRuntimeConfig(
        {
          EXPO_PUBLIC_API_URL: 'https://api.partyhug.test/v1/',
          EXPO_PUBLIC_DATA_SOURCE: 'api',
        },
        true,
      ),
    ).toEqual({
      apiBaseUrl: 'https://api.partyhug.test/v1',
      dataSource: 'api',
    });
  });
});
