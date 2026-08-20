const { describe, expect, it } = require('@jest/globals');

const { resolveRuntimeConfig, RuntimeConfigError } = require('./runtime-config');

describe('runtime data source configuration', () => {
  it('only enables mock data through explicit configuration', () => {
    expect(() => resolveRuntimeConfig({})).toThrow(
      'EXPO_PUBLIC_API_URL is required when EXPO_PUBLIC_DATA_SOURCE=api.',
    );
    expect(resolveRuntimeConfig({ EXPO_PUBLIC_ENABLE_MOCK_DATA: 'true' })).toEqual({
      dataSource: 'mock',
    });
  });

  it('rejects mock data in production and conflicting configuration', () => {
    expect(() => resolveRuntimeConfig({
      APP_ENV: 'production',
      EXPO_PUBLIC_ENABLE_MOCK_DATA: 'true',
    })).toThrow('Mock data is disabled in production.');
    expect(() => resolveRuntimeConfig({
      EXPO_PUBLIC_DATA_SOURCE: 'mock',
      EXPO_PUBLIC_ENABLE_MOCK_DATA: 'false',
    })).toThrow('EXPO_PUBLIC_DATA_SOURCE conflicts with EXPO_PUBLIC_ENABLE_MOCK_DATA.');
  });

  it('rejects malformed mock flags', () => {
    expect(() => resolveRuntimeConfig({ EXPO_PUBLIC_ENABLE_MOCK_DATA: 'yes' }))
      .toThrow('Invalid EXPO_PUBLIC_ENABLE_MOCK_DATA');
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

  it('uses the Metro LAN host for the local API on a physical Android device', () => {
    expect(
      resolveRuntimeConfig(
        {
          EXPO_PUBLIC_API_URL: 'http://10.0.2.2:8000/api',
          EXPO_PUBLIC_DATA_SOURCE: 'api',
        },
        true,
        {
          isPhysicalDevice: true,
          metroHostUri: '192.168.0.42:8081',
          platform: 'android',
        },
      ),
    ).toEqual({
      apiBaseUrl: 'http://192.168.0.42:8000/api',
      dataSource: 'api',
    });
  });

  it('keeps the Android emulator host unchanged outside a physical Android device', () => {
    expect(
      resolveRuntimeConfig(
        {
          EXPO_PUBLIC_API_URL: 'http://10.0.2.2:8000/api',
          EXPO_PUBLIC_DATA_SOURCE: 'api',
        },
        true,
        {
          isPhysicalDevice: false,
          metroHostUri: '192.168.0.42:8081',
          platform: 'android',
        },
      ),
    ).toEqual({
      apiBaseUrl: 'http://10.0.2.2:8000/api',
      dataSource: 'api',
    });
  });
});
