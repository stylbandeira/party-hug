import type { UserProfile } from '@/features/profile/models/user-profile';

export const completeProfileMock = {
  id: 'user-complete',
  name: 'Marina Oliveira',
  email: 'marina.oliveira@partyhug.test',
  phone: '+55 81 99999-1234',
  cpf: '000.000.000-00',
  birthDate: '1995-04-12',
  avatarUrl: 'https://cdn.partyhug.test/avatars/user-complete.png',
} satisfies UserProfile;

export const incompleteProfileMock = {
  id: 'user-incomplete',
  name: 'Pessoa de Teste',
  email: 'pessoa@partyhug.test',
} satisfies UserProfile;

export const mockProfileScenarios = {
  complete: completeProfileMock,
  incomplete: incompleteProfileMock,
} as const satisfies Record<string, UserProfile>;

export type MockProfileScenario = keyof typeof mockProfileScenarios;
