export type UserProfile = "admin" | "company" | "seller" | "client";

export type AuthenticatedUser = {
  id: number;
  name: string;
  email: string;
  user_type: UserProfile;
  cpf: string | null;
  cnpj: string | null;
  phone: string | null;
  company_id: number | null;
  company?: { id: number; name: string } | null;
  status: "active" | "inactive";
  created_at: string | null;
  updated_at: string | null;
};

export type ApiLoginResponse = {
  data: {
    token: string;
    token_type: "Bearer";
    profile: UserProfile;
    permissions: string[];
    user: AuthenticatedUser;
    real_user: AuthenticatedUser;
    impersonation: ImpersonationState;
  };
};

export type AuthSession = {
  profile: UserProfile;
  permissions: string[];
  user: AuthenticatedUser;
  realUser: AuthenticatedUser;
  impersonation: ImpersonationState;
};

export type ImpersonationState = {
  active: boolean;
  company: AuthenticatedUser | null;
  started_at: string | null;
};

export type ApiAuthenticatedUserResponse = {
  data: {
    user: AuthenticatedUser;
    real_user: AuthenticatedUser;
    user_type: UserProfile;
    permissions: string[];
    impersonation: ImpersonationState;
    profile: Record<string, string | null>;
  };
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  user_type: UserProfile;
  cpf?: string;
  cnpj?: string;
  phone?: string;
};

export type ApiRegisterResponse = { data: AuthenticatedUser };
