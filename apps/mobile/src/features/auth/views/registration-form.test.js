const { describe, expect, it } = require('@jest/globals');
const { fireEvent, render } = require('@testing-library/react-native');

const { AuthForm } = require('./auth-form');

describe('mobile client registration form', () => {
  it('shows client fields without offering privileged profile selection', async () => {
    const screen = await render(<AuthForm />);

    await fireEvent.press(screen.getByText('Criar conta'));

    expect(screen.getByLabelText('Nome')).toBeTruthy();
    expect(screen.getByLabelText('CPF')).toBeTruthy();
    expect(screen.getByLabelText('Telefone (opcional)')).toBeTruthy();
    expect(screen.getByLabelText('Confirmar senha')).toBeTruthy();
    expect(screen.queryByText('Administrador')).toBeNull();
    expect(screen.queryByText('Empresa')).toBeNull();
  });
});
