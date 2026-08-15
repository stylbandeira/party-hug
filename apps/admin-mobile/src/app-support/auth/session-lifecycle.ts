import type { AuthService } from '@/features/auth/services/auth-service';
import type { CardSelectionService } from '@/features/home/services/card-selection-service';

export async function clearSessionData(
  authService: AuthService,
  cardSelectionService: CardSelectionService,
) {
  await Promise.allSettled([authService.logout(), cardSelectionService.clear()]);
}
