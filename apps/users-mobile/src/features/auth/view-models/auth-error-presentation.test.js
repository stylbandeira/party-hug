const { describe, expect, it } = require('@jest/globals');

const { ApiClientError } = require('@/core/http/api-client');
const { getAuthenticationErrorMessage } = require('./use-auth-view-model');

describe('authentication error presentation', () => {
  it('identifies invalid credentials', () => {
    expect(
      getAuthenticationErrorMessage(new ApiClientError('Unauthorized', 'http', 401)),
    ).toBe('E-mail ou senha inválidos.');
  });

  it('identifies connection failures', () => {
    expect(
      getAuthenticationErrorMessage(new ApiClientError('Network unavailable', 'network')),
    ).toBe(
      'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.',
    );
  });

  it('identifies request timeouts', () => {
    expect(
      getAuthenticationErrorMessage(new ApiClientError('Timed out', 'timeout')),
    ).toBe('A API não respondeu. Confirme se o aparelho e o servidor estão na mesma rede.');
  });

  it('uses a safe message for unexpected errors', () => {
    expect(getAuthenticationErrorMessage(new Error('Unexpected'))).toBe(
      'Não foi possível autenticar. Confira os dados e tente novamente.',
    );
  });
});
