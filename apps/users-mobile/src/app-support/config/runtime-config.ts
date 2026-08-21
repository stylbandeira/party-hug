import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

import { API_INTEGRATION_ENABLED } from '@/core/http/api-routes';

export type DataSource = 'api' | 'mock';

export type RuntimeConfig = {
  apiBaseUrl?: string;
  dataSource: DataSource;
};

type RuntimeEnvironment = {
  APP_ENV?: string;
  EXPO_PUBLIC_API_URL?: string;
  EXPO_PUBLIC_DATA_SOURCE?: string;
  EXPO_PUBLIC_ENABLE_MOCK_DATA?: string;
};

type RuntimeNetworkContext = {
  isPhysicalDevice: boolean;
  metroHostUri?: string;
  platform: string;
};

export class RuntimeConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RuntimeConfigError';
  }
}

function parseApiUrl(value: string | undefined, network: RuntimeNetworkContext) {
  if (!value) {
    throw new RuntimeConfigError(
      'EXPO_PUBLIC_API_URL is required when EXPO_PUBLIC_DATA_SOURCE=api.',
    );
  }

  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid protocol.');

    if (url.hostname === '10.0.2.2' && (network.isPhysicalDevice || network.platform === 'web')) {
      const metroHost = getLanHostname(network.metroHostUri)
        ?? (network.platform === 'web' ? getBrowserHostname() : undefined);
      if (metroHost) url.hostname = metroHost;
    }

    return url.toString().replace(/\/$/, '');
  } catch {
    throw new RuntimeConfigError(
      `Invalid EXPO_PUBLIC_API_URL: "${value}". Use an absolute HTTP(S) URL.`,
    );
  }
}

function getBrowserHostname() {
  return typeof window !== 'undefined' && window.location.hostname
    ? window.location.hostname
    : undefined;
}

function getLanHostname(hostUri: string | undefined) {
  if (!hostUri) return undefined;

  try {
    const hostname = new URL(`http://${hostUri}`).hostname;
    const octets = hostname.split('.').map(Number);
    const isPrivateIpv4 = octets.length === 4 && octets.every(Number.isInteger) && (
      octets[0] === 10
      || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31)
      || (octets[0] === 192 && octets[1] === 168)
    );

    return isPrivateIpv4 ? hostname : undefined;
  } catch {
    return undefined;
  }
}

export function resolveRuntimeConfig(
  environment: RuntimeEnvironment = {
    APP_ENV: Constants.expoConfig?.extra?.environment,
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_DATA_SOURCE: process.env.EXPO_PUBLIC_DATA_SOURCE,
    EXPO_PUBLIC_ENABLE_MOCK_DATA: process.env.EXPO_PUBLIC_ENABLE_MOCK_DATA
      ?? (process.env.NODE_ENV === 'test' ? 'true' : undefined),
  },
  apiIntegrationEnabled: boolean = API_INTEGRATION_ENABLED,
  network: RuntimeNetworkContext = {
    isPhysicalDevice: Device.isDevice,
    metroHostUri: Constants.expoConfig?.hostUri,
    platform: Platform.OS,
  },
): RuntimeConfig {
  const legacyDataSource = environment.EXPO_PUBLIC_DATA_SOURCE;
  if (legacyDataSource && legacyDataSource !== 'api' && legacyDataSource !== 'mock') {
    throw new RuntimeConfigError(
      `Invalid EXPO_PUBLIC_DATA_SOURCE: "${legacyDataSource}". Expected "mock" or "api".`,
    );
  }

  const rawMockFlag = environment.EXPO_PUBLIC_ENABLE_MOCK_DATA;
  if (rawMockFlag && rawMockFlag !== 'true' && rawMockFlag !== 'false') {
    throw new RuntimeConfigError(
      `Invalid EXPO_PUBLIC_ENABLE_MOCK_DATA: "${rawMockFlag}". Expected "true" or "false".`,
    );
  }

  const mockEnabled = rawMockFlag ? rawMockFlag === 'true' : legacyDataSource === 'mock';
  if (legacyDataSource && (legacyDataSource === 'mock') !== mockEnabled) {
    throw new RuntimeConfigError(
      'EXPO_PUBLIC_DATA_SOURCE conflicts with EXPO_PUBLIC_ENABLE_MOCK_DATA.',
    );
  }
  if (environment.APP_ENV === 'production' && mockEnabled) {
    throw new RuntimeConfigError('Mock data is disabled in production.');
  }

  const dataSource: DataSource = mockEnabled ? 'mock' : 'api';
  if (dataSource === 'mock') return { dataSource };

  const apiBaseUrl = parseApiUrl(environment.EXPO_PUBLIC_API_URL, network);

  if (!apiIntegrationEnabled) {
    throw new RuntimeConfigError(
      'API mode is not available: backend integration is explicitly pending. Use EXPO_PUBLIC_DATA_SOURCE=mock.',
    );
  }

  return { apiBaseUrl, dataSource };
}

export const runtimeConfig = resolveRuntimeConfig();
