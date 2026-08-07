import { useQuery } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { ProfileService } from '@/features/profile/services/profile-service';
import { createProfilePresentation } from '@/features/profile/view-models/profile-presentation';

export function useProfileViewModel(service: ProfileService = dependencies.profileService) {
  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: () => service.getProfile(),
  });
  const profile = profileQuery.data
    ? createProfilePresentation(profileQuery.data)
    : undefined;

  return {
    error: profileQuery.isError ? 'Não foi possível carregar o perfil.' : undefined,
    isLoading: profileQuery.isLoading,
    load: profileQuery.refetch,
    profile,
    state: resolveViewState({
      hasError: profileQuery.isError,
      isEmpty: profileQuery.data === undefined,
      isLoading: profileQuery.isLoading,
    }),
  };
}
