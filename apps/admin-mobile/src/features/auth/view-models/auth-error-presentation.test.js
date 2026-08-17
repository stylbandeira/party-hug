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

  it('explains when the email was probably registered by an earlier timed-out request', () => {
    expect(
      getAuthenticationErrorMessage(new ApiClientError(
        'The given data was invalid.',
        'http',
        422,
        undefined,
        { email: ['The email has already been taken.'] },
      )),
    ).toBe(
      'Este e-mail já está cadastrado. Se a tentativa anterior expirou, tente entrar com a mesma senha.',
    );
  });

  it('explains invalid CPF and password validation responses', () => {
    expect(
      getAuthenticationErrorMessage(new ApiClientError(
        'Invalid.',
        'http',
        422,
        undefined,
        { cpf: ['The cpf field is invalid.'] },
      )),
    ).toBe('Confira o CPF informado.');

    expect(
      getAuthenticationErrorMessage(new ApiClientError(
        'Invalid.',
        'http',
        422,
        undefined,
        { password: ['The password field format is invalid.'] },
      )),
    ).toContain('A senha deve ter ao menos 8 caracteres');
  });

  it('uses a safe message for unexpected errors', () => {
    expect(getAuthenticationErrorMessage(new Error('Unexpected'))).toBe(
      'Não foi possível autenticar. Confira os dados e tente novamente.',
    );
  });
});
