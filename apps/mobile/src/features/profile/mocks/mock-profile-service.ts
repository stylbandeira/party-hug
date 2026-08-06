import type { ProfileService } from '@/features/profile/services/profile-service';

export const mockProfileService: ProfileService = {
  getProfile: async () => ({
    id: 'user-1',
    name: 'Pessoa de Teste',
    email: 'pessoa@partyhug.test',
  }),
};
