export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  cpf?: string;
  birthDate?: string;
  avatarUrl?: string;
  status?: 'active' | 'inactive';
  userType?: 'admin' | 'company' | 'client';
};
