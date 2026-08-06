const DEFAULT_API_URL = 'http://10.0.2.2:8000/api';

export type DataSource = 'mock' | 'api';

export function parseDataSource(value: string | undefined): DataSource {
  if (value === undefined || value === 'mock') return 'mock';
  if (value === 'api') return 'api';

  throw new Error(`Invalid EXPO_PUBLIC_DATA_SOURCE: ${value}. Expected "mock" or "api".`);
}

export const env = Object.freeze({
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL,
  dataSource: parseDataSource(process.env.EXPO_PUBLIC_DATA_SOURCE),
});
