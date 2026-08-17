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
  EXPO_PUBLIC_API_URL?: string;
  EXPO_PUBLIC_DATA_SOURCE?: string;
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

    if (network.platform === 'android' && network.isPhysicalDevice && url.hostname === '10.0.2.2') {
      const metroHost = getLanHostname(network.metroHostUri);
      if (metroHost) url.hostname = metroHost;
    }

    return url.toString().replace(/\/$/, '');
  } catch {
    throw new RuntimeConfigError(
      `Invalid EXPO_PUBLIC_API_URL: "${value}". Use an absolute HTTP(S) URL.`,
    );
  }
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
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_DATA_SOURCE: process.env.EXPO_PUBLIC_DATA_SOURCE,
  },
  apiIntegrationEnabled: boolean = API_INTEGRATION_ENABLED,
  network: RuntimeNetworkContext = {
    isPhysicalDevice: Device.isDevice,
    metroHostUri: Constants.expoConfig?.hostUri,
    platform: Platform.OS,
  },
): RuntimeConfig {
  const dataSource = environment.EXPO_PUBLIC_DATA_SOURCE ?? 'mock';

  if (dataSource === 'mock') return { dataSource };

  if (dataSource !== 'api') {
    throw new RuntimeConfigError(
      `Invalid EXPO_PUBLIC_DATA_SOURCE: "${dataSource}". Expected "mock" or "api".`,
    );
  }

  const apiBaseUrl = parseApiUrl(environment.EXPO_PUBLIC_API_URL, network);

  if (!apiIntegrationEnabled) {
    throw new RuntimeConfigError(
      'API mode is not available: backend integration is explicitly pending. Use EXPO_PUBLIC_DATA_SOURCE=mock.',
    );
  }

  return { apiBaseUrl, dataSource };
}

export const runtimeConfig = resolveRuntimeConfig();
