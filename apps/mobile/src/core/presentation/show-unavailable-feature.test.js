const { afterEach, describe, expect, it, jest } = require('@jest/globals');
const { Alert } = require('react-native');

const { showUnavailableFeature } = require('./show-unavailable-feature');

afterEach(() => jest.restoreAllMocks());

describe('showUnavailableFeature', () => {
  it('explains that a future action is unavailable', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    showUnavailableFeature('A recuperação de senha');

    expect(alert).toHaveBeenCalledWith(
      'Funcionalidade indisponível',
      expect.stringContaining('recuperação de senha'),
    );
  });

  it('accepts a specific coming-soon message', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    showUnavailableFeature('A edição de perfil', 'Edição de perfil disponível em breve.');

    expect(alert).toHaveBeenCalledWith(
      'Funcionalidade indisponível',
      'Edição de perfil disponível em breve.',
    );
  });
});
