import { API_INTEGRATION_ENABLED } from '@/core/http/api-routes';

export type DataSource = 'api' | 'mock';

export type RuntimeConfig = {
  apiBaseUrl?: string;
  dataSource: DataSource;
};

type RuntimeEnvironment = {
  EXPO_PUBLIC_API_URL?: string;
  EXPO_PUBLIC_DATA_SOURCE?: string;
};

export class RuntimeConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RuntimeConfigError';
  }
}

function parseApiUrl(value: string | undefined) {
  if (!value) {
    throw new RuntimeConfigError(
      'EXPO_PUBLIC_API_URL is required when EXPO_PUBLIC_DATA_SOURCE=api.',
    );
  }

  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid protocol.');
    return url.toString().replace(/\/$/, '');
  } catch {
    throw new RuntimeConfigError(
      `Invalid EXPO_PUBLIC_API_URL: "${value}". Use an absolute HTTP(S) URL.`,
    );
  }
}

export function resolveRuntimeConfig(
  environment: RuntimeEnvironment = {
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_DATA_SOURCE: process.env.EXPO_PUBLIC_DATA_SOURCE,
  },
  apiIntegrationEnabled: boolean = API_INTEGRATION_ENABLED,
): RuntimeConfig {
  const dataSource = environment.EXPO_PUBLIC_DATA_SOURCE ?? 'mock';

  if (dataSource === 'mock') return { dataSource };

  if (dataSource !== 'api') {
    throw new RuntimeConfigError(
      `Invalid EXPO_PUBLIC_DATA_SOURCE: "${dataSource}". Expected "mock" or "api".`,
    );
  }

  const apiBaseUrl = parseApiUrl(environment.EXPO_PUBLIC_API_URL);

  if (!apiIntegrationEnabled) {
    throw new RuntimeConfigError(
      'API mode is not available: backend integration is explicitly pending. Use EXPO_PUBLIC_DATA_SOURCE=mock.',
    );
  }

  return { apiBaseUrl, dataSource };
}

export const runtimeConfig = resolveRuntimeConfig();
