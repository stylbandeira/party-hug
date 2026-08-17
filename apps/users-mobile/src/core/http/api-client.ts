import type { SessionService } from '@/app-support/auth/session-service';

export type ApiClientErrorCode = 'http' | 'network' | 'timeout';

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly code: ApiClientErrorCode,
    public readonly status?: number,
    options?: ErrorOptions,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message, options);
    this.name = 'ApiClientError';
  }
}

export type ApiErrorInterceptor = (error: ApiClientError) => void | Promise<void>;

export type ApiRequestOptions<TBody = unknown> = {
  authenticated?: boolean;
  body?: TBody;
  headers?: Record<string, string>;
  method?: 'DELETE' | 'GET' | 'PATCH' | 'POST' | 'PUT';
  timeoutMs?: number;
};

export interface ApiClient {
  request<TResponse, TBody = unknown>(
    path: string,
    options?: ApiRequestOptions<TBody>,
  ): Promise<TResponse>;
}

type ApiClientConfig = {
  baseUrl: string;
  fetchImplementation?: typeof fetch;
  onError?: ApiErrorInterceptor;
  sessionService: SessionService;
  timeoutMs?: number;
};

export function createApiClient({
  baseUrl,
  fetchImplementation = globalThis.fetch,
  onError,
  sessionService,
  timeoutMs: defaultTimeoutMs = 10_000,
}: ApiClientConfig): ApiClient {
  const normalizedBaseUrl = baseUrl.replace(/\/$/, '');

  return {
    async request<TResponse, TBody = unknown>(
      path: string,
      options: ApiRequestOptions<TBody> = {},
    ) {
      const controller = new AbortController();
      const timeout = setTimeout(
        () => controller.abort(),
        options.timeoutMs ?? defaultTimeoutMs,
      );

      try {
        const token = options.authenticated === false
          ? undefined
          : await sessionService.getAccessToken();
        const response = await fetchImplementation(`${normalizedBaseUrl}/${path.replace(/^\//, '')}`, {
          body: options.body === undefined ? undefined : JSON.stringify(options.body),
          headers: {
            Accept: 'application/json',
            ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
          },
          method: options.method ?? 'GET',
          signal: controller.signal,
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => undefined) as
            | { message?: string; errors?: Record<string, string[]> }
            | undefined;
          throw new ApiClientError(
            payload?.message ?? `HTTP request failed with status ${response.status}.`,
            'http',
            response.status,
            undefined,
            payload?.errors,
          );
        }

        if (response.status === 204) return undefined as TResponse;

        return await response.json() as TResponse;
      } catch (cause) {
        const error = cause instanceof ApiClientError
          ? cause
          : controller.signal.aborted
            ? new ApiClientError('HTTP request timed out.', 'timeout', undefined, { cause })
            : new ApiClientError('HTTP request failed.', 'network', undefined, { cause });

        await onError?.(error);
        throw error;
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}
