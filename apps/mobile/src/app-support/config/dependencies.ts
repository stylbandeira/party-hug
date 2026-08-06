import type { AuthService } from '@/features/auth/services/auth-service';
import { authService } from '@/features/auth/services/api-auth-service';

type Dependencies = {
  authService: AuthService;
};

export const dependencies: Dependencies = {
  authService,
};
