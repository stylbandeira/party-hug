const { describe, expect, it } = require('@jest/globals');
const { render } = require('@testing-library/react-native');

const { AuthForm } = require('./auth-form');

describe('seller authentication form', () => {
  it('shows only the seller login fields', async () => {
    const screen = await render(<AuthForm />);

    expect(screen.getByLabelText('E-mail')).toBeTruthy();
    expect(screen.getByLabelText('Senha')).toBeTruthy();
    expect(screen.queryByText('Criar conta')).toBeNull();
    expect(screen.queryByLabelText('CPF')).toBeNull();
  });
});
