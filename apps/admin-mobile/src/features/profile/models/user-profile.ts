export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  cpf?: string;
  cnpj?: string;
  birthDate?: string;
  avatarUrl?: string;
  status?: 'active' | 'inactive';
  userType?: 'admin' | 'company' | 'seller' | 'client';
};

export type UpdateUserProfile = Pick<UserProfile, 'name' | 'email' | 'phone' | 'cpf' | 'cnpj'>;
