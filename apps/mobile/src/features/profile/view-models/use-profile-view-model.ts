import { useQuery } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { ProfileService } from '@/features/profile/services/profile-service';

export function useProfileViewModel(service: ProfileService = dependencies.profileService) {
  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: () => service.getProfile(),
  });

  return {
    error: profileQuery.isError ? 'Não foi possível carregar o perfil.' : undefined,
    isLoading: profileQuery.isLoading,
    load: profileQuery.refetch,
    profile: profileQuery.data,
    state: resolveViewState({
      hasError: profileQuery.isError,
      isEmpty: profileQuery.data === undefined,
      isLoading: profileQuery.isLoading,
    }),
  };
}
