export type AuthMode = 'login' | 'signup';

export type AuthCredentials = {
  email: string;
  password: string;
};

export type Registration = AuthCredentials & {
  cpf: string;
  name: string;
  passwordConfirmation: string;
  phone?: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  cpf?: string | null;
  profile: 'admin' | 'company' | 'seller' | 'client';
};

export type AuthSession = {
  token: string;
  user: User;
};
