const { describe, expect, it } = require('@jest/globals');

const {
  createProfilePresentation,
  formatBirthDate,
  formatCpf,
  formatPhone,
  getInitials,
} = require('./profile-presentation');

describe('profile presentation', () => {
  it('formats Brazilian personal fields outside the view', () => {
    expect(formatCpf('12345678901')).toBe('123.456.789-01');
    expect(formatPhone('5581999991234')).toBe('+55 (81) 99999-1234');
    expect(formatBirthDate('1995-04-12')).toBe('12/04/1995');
  });

  it('exposes initials for an avatar without an image', () => {
    expect(getInitials('Marina Oliveira Silva')).toBe('MO');
    expect(getInitials('')).toBe('?');
  });

  it('handles every optional field when absent', () => {
    expect(
      createProfilePresentation({
        id: 'user-incomplete',
        name: 'Pessoa de Teste',
        email: 'pessoa@partyhug.test',
      }),
    ).toEqual({
      avatarUrl: undefined,
      birthDate: 'Não informado',
      cpf: 'Não informado',
      email: 'pessoa@partyhug.test',
      id: 'user-incomplete',
      initials: 'PD',
      name: 'Pessoa de Teste',
      phone: 'Não informado',
    });
  });
});
