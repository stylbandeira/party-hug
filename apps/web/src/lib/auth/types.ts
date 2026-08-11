export type UserProfile = "admin" | "company" | "client";

export type AuthenticatedUser = {
  id: number;
  name: string;
  email: string;
  user_type: UserProfile;
  cpf: string | null;
  cnpj: string | null;
  phone: string | null;
  status: "active" | "inactive";
  created_at: string | null;
  updated_at: string | null;
};

export type ApiLoginResponse = {
  data: {
    token: string;
    token_type: "Bearer";
    profile: UserProfile;
    user: AuthenticatedUser;
  };
};

export type AuthSession = {
  profile: UserProfile;
  user: AuthenticatedUser;
};

export type ApiAuthenticatedUserResponse = {
  data: {
    user: AuthenticatedUser;
    user_type: UserProfile;
    profile: Record<string, string | null>;
  };
};
