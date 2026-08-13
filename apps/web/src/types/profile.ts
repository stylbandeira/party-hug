import type { AuthenticatedUser, UserProfile } from "./auth";

export type ProfileDetails = {
  cpf: string | null;
  cnpj?: string | null;
  phone: string | null;
};

export type ProfileResponse = {
  user: AuthenticatedUser;
  user_type: UserProfile;
  profile: ProfileDetails;
};

export type UpdateProfileRequest = {
  name: string;
  email: string;
  cpf?: string | null;
  cnpj?: string | null;
  phone?: string | null;
};
