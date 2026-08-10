import { useQuery } from '@tanstack/react-query';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import { showUnavailableFeature } from '@/core/presentation/show-unavailable-feature';
import type { ProfileService } from '@/features/profile/services/profile-service';
import { createProfilePresentation } from '@/features/profile/view-models/profile-presentation';

const PROFILE_EDITING_ENABLED = false;

export function useProfileViewModel(service: ProfileService = dependencies.profileService) {
  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: () => service.getProfile(),
  });
  const profile = profileQuery.data
    ? createProfilePresentation(profileQuery.data)
    : undefined;

  function editProfile() {
    if (!PROFILE_EDITING_ENABLED) {
      showUnavailableFeature(
        'A edição de perfil.',
        'Edição de perfil disponível em breve.',
      );
    }
  }

  return {
    editProfile,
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
