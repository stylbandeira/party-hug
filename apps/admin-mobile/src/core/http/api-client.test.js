const { afterEach, describe, expect, it, jest } = require('@jest/globals');

const { ApiClientError, createApiClient } = require('./api-client');

function createSessionService(token = 'session-token') {
  return {
    clear: jest.fn(),
    getAccessToken: jest.fn(async () => token),
    getSession: jest.fn(),
    setSession: jest.fn(),
  };
}

function response({ body, ok = true, status = 200 }) {
  return {
    json: jest.fn(async () => body),
    ok,
    status,
  };
}

afterEach(() => {
  jest.useRealTimers();
});

describe('API client', () => {
  it('uses the base URL, default headers and token from the session service', async () => {
    const fetchImplementation = jest.fn(async () =>
      response({ body: { id: 'event-1', name: 'Festival' } }),
    );
    const sessionService = createSessionService();
    const client = createApiClient({
      baseUrl: 'https://api.partyhug.test/v1/',
      fetchImplementation,
      sessionService,
    });

    const event = await client.request('/events/event-1', {
      headers: { 'X-Client': 'mobile' },
    });

    expect(event).toEqual({ id: 'event-1', name: 'Festival' });
    expect(sessionService.getAccessToken).toHaveBeenCalledTimes(1);
    expect(fetchImplementation).toHaveBeenCalledWith(
      'https://api.partyhug.test/v1/events/event-1',
      expect.objectContaining({
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer session-token',
          'X-Client': 'mobile',
        },
        method: 'GET',
      }),
    );
  });

  it('serializes typed bodies and can skip authentication', async () => {
    const fetchImplementation = jest.fn(async () => response({ body: { token: 'new-token' } }));
    const sessionService = createSessionService();
    const client = createApiClient({
      baseUrl: 'https://api.partyhug.test',
      fetchImplementation,
      sessionService,
    });

    await client.request('/login', {
      authenticated: false,
      body: { email: 'pessoa@partyhug.test', password: 'senha' },
      method: 'POST',
    });

    expect(sessionService.getAccessToken).not.toHaveBeenCalled();
    expect(fetchImplementation).toHaveBeenCalledWith(
      'https://api.partyhug.test/login',
      expect.objectContaining({
        body: JSON.stringify({ email: 'pessoa@partyhug.test', password: 'senha' }),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      }),
    );
  });

  it('intercepts HTTP errors with status information', async () => {
    const onError = jest.fn();
    const client = createApiClient({
      baseUrl: 'https://api.partyhug.test',
      fetchImplementation: jest.fn(async () => response({ ok: false, status: 401 })),
      onError,
      sessionService: createSessionService(),
    });

    await expect(client.request('/profile')).rejects.toEqual(
      expect.objectContaining({ code: 'http', status: 401 }),
    );
    expect(onError).toHaveBeenCalledWith(expect.any(ApiClientError));
  });

  it('preserves validation details returned by the API', async () => {
    const client = createApiClient({
      baseUrl: 'https://api.partyhug.test',
      fetchImplementation: jest.fn(async () => response({
        body: {
          message: 'The given data was invalid.',
          errors: { email: ['The email has already been taken.'] },
        },
        ok: false,
        status: 422,
      })),
      sessionService: createSessionService(),
    });

    await expect(client.request('/register')).rejects.toEqual(
      expect.objectContaining({
        code: 'http',
        errors: { email: ['The email has already been taken.'] },
        message: 'The given data was invalid.',
        status: 422,
      }),
    );
  });

  it('aborts and intercepts requests that exceed the timeout', async () => {
    jest.useFakeTimers();
    const onError = jest.fn();
    const fetchImplementation = jest.fn((_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () => reject(new Error('aborted')));
      }),
    );
    const client = createApiClient({
      baseUrl: 'https://api.partyhug.test',
      fetchImplementation,
      onError,
      sessionService: createSessionService(),
      timeoutMs: 500,
    });
    const request = client.request('/slow');
    const rejection = expect(request).rejects.toEqual(
      expect.objectContaining({ code: 'timeout' }),
    );

    await jest.advanceTimersByTimeAsync(500);

    await rejection;
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: 'timeout' }));
  });
});
