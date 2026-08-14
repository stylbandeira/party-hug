import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { UpdateUserProfile } from '@/features/profile/models/user-profile';
import type { ProfileService } from '@/features/profile/services/profile-service';
import { createProfilePresentation } from '@/features/profile/view-models/profile-presentation';

export type ProfileFormField = 'name' | 'email' | 'phone' | 'cpf' | 'cnpj';
type ProfileForm = Record<ProfileFormField, string>;
const emptyForm: ProfileForm = { name: '', email: '', phone: '', cpf: '', cnpj: '' };

export function useProfileViewModel(service: ProfileService = dependencies.profileService) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ProfileFormField, string>>>({});
  const [savedMessage, setSavedMessage] = useState<string>();
  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: () => service.getProfile(),
  });
  const profile = profileQuery.data
    ? createProfilePresentation(profileQuery.data)
    : undefined;
  const updateMutation = useMutation({
    mutationFn: (updates: UpdateUserProfile) => service.updateProfile(updates),
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(['profile'], updatedProfile);
      setIsEditing(false);
      setSavedMessage('Perfil atualizado com sucesso.');
    },
  });

  function editProfile() {
    const current = profileQuery.data;
    if (!current) return;
    setForm({ name: current.name, email: current.email, phone: current.phone ?? '', cpf: current.cpf ?? '', cnpj: current.cnpj ?? '' });
    setFieldErrors({});
    setSavedMessage(undefined);
    setIsEditing(true);
  }

  function updateField(field: ProfileFormField, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  function cancelEditing() {
    setIsEditing(false);
    setFieldErrors({});
  }

  function saveProfile() {
    const errors: Partial<Record<ProfileFormField, string>> = {};
    if (form.name.trim().length < 2) errors.name = 'Informe seu nome completo.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Informe um e-mail válido.';
    if (profileQuery.data?.userType === 'client' && form.cpf.replace(/\D/g, '').length !== 11) errors.cpf = 'Informe um CPF com 11 dígitos.';
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    updateMutation.mutate({
      name: form.name.trim(), email: form.email.trim(), phone: form.phone || undefined,
      cpf: form.cpf || undefined, cnpj: form.cnpj || undefined,
    });
  }

  return {
    cancelEditing,
    editProfile,
    error: profileQuery.isError ? 'Não foi possível carregar o perfil.' : updateMutation.isError ? 'Não foi possível atualizar o perfil.' : undefined,
    fieldErrors,
    form,
    isEditing,
    isLoading: profileQuery.isLoading,
    isSaving: updateMutation.isPending,
    load: profileQuery.refetch,
    profile,
    saveProfile,
    savedMessage,
    state: resolveViewState({
      hasError: profileQuery.isError,
      isEmpty: profileQuery.data === undefined,
      isLoading: profileQuery.isLoading,
    }),
    updateField,
  };
}
