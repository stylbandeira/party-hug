const { describe, expect, it } = require('@jest/globals');
const { render, userEvent } = require('@testing-library/react-native');

const { AuthForm } = require('./auth-form');

describe('authentication form', () => {
  it('switches from login to the complete registration form', async () => {
    const screen = await render(<AuthForm />);
    const user = userEvent.setup();

    expect(screen.getByLabelText('E-mail')).toBeTruthy();
    expect(screen.getByLabelText('Senha')).toBeTruthy();
    expect(screen.queryByLabelText('CPF')).toBeNull();

    await user.press(screen.getByText('Criar conta'));

    expect(screen.getByLabelText('Nome')).toBeTruthy();
    expect(screen.getByLabelText('Confirmar senha')).toBeTruthy();
    expect(screen.getByLabelText('CPF')).toBeTruthy();
    expect(screen.getByLabelText('Telefone (opcional)')).toBeTruthy();
    expect(screen.getByText('Cadastrar')).toBeTruthy();
  });
});
