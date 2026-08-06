export type AuthMode = 'login' | 'signup';

export type AuthCredentials = {
  email: string;
  password: string;
};

export type Registration = AuthCredentials & {
  name: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
};

export type AuthSession = {
  token: string;
  user: User;
};
