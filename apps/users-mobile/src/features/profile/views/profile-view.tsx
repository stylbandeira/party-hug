import { StyleSheet, View } from 'react-native';

import { ViewStateContent } from '@/components/feedback/view-state-content';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { AppAvatar } from '@/components/ui/app-avatar';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { AppInput } from '@/components/ui/app-input';
import { AppText } from '@/components/ui/app-text';
import { Divider } from '@/components/ui/divider';
import { theme as tokens } from '@/core/theme/theme';
import { featureScreenStyles } from '@/core/theme/feature-screen-styles';
import { useProfileViewModel } from '@/features/profile/view-models/use-profile-view-model';

export function ProfileView() {
  const viewModel = useProfileViewModel();

  return (
    <AuthenticatedScreen
      contentContainerStyle={featureScreenStyles.scrollContent}
      subtitle="Sua conta">
      <View style={featureScreenStyles.content}>
        <SectionHeader description="Confira seus dados pessoais." title="Perfil" />
        <ViewStateContent
          emptyTitle="Perfil não encontrado"
          error={viewModel.error}
          onRetry={viewModel.load}
          state={viewModel.state}>
          {viewModel.profile && (
            <AppCard
              accessibilityLabel="Dados pessoais"
              style={styles.card}
              variant="outlined">
              <AppAvatar
                initials={viewModel.profile.initials}
                name={viewModel.profile.name}
                size="lg"
                source={viewModel.profile.avatarUrl}
              />
              <View style={styles.copy}>
                <AppText style={styles.centeredText} variant="captionStrong">
                  {viewModel.profile.name}
                </AppText>
                <AppText color="muted" style={styles.centeredText} variant="caption">
                  {viewModel.profile.email}
                </AppText>
              </View>
              <Divider />
              {viewModel.isEditing ? (
                <View style={styles.details}>
                  <AppInput autoCapitalize="words" autoComplete="name" error={viewModel.fieldErrors.name} label="Nome completo" onChangeText={(value) => viewModel.updateField('name', value)} value={viewModel.form.name} />
                  <AppInput autoCapitalize="none" autoComplete="email" error={viewModel.fieldErrors.email} keyboardType="email-address" label="E-mail" onChangeText={(value) => viewModel.updateField('email', value)} value={viewModel.form.email} />
                  <AppInput error={viewModel.fieldErrors.cpf} keyboardType="number-pad" label="CPF" onChangeText={(value) => viewModel.updateField('cpf', value)} value={viewModel.form.cpf} />
                  {viewModel.profile.userType === 'Empresa' && <AppInput error={viewModel.fieldErrors.cnpj} keyboardType="number-pad" label="CNPJ" onChangeText={(value) => viewModel.updateField('cnpj', value)} value={viewModel.form.cnpj} />}
                  <AppInput autoComplete="tel" error={viewModel.fieldErrors.phone} keyboardType="phone-pad" label="Telefone" onChangeText={(value) => viewModel.updateField('phone', value)} value={viewModel.form.phone} />
                  {viewModel.error && <AppText accessibilityRole="alert" color="danger" variant="caption">{viewModel.error}</AppText>}
                </View>
              ) : <View style={styles.details}>
                <ProfileField label="Telefone" value={viewModel.profile.phone} />
                <ProfileField label="CPF" value={viewModel.profile.cpf} />
                {viewModel.profile.cnpj && <ProfileField label="CNPJ" value={viewModel.profile.cnpj} />}
                {viewModel.profile.userType && (
                  <ProfileField label="Tipo de conta" value={viewModel.profile.userType} />
                )}
                {viewModel.profile.status && (
                  <ProfileField label="Situação" value={viewModel.profile.status} />
                )}
                {viewModel.profile.birthDate && (
                  <ProfileField
                    label="Data de nascimento"
                    value={viewModel.profile.birthDate}
                  />
                )}
              </View>}
              <Divider />
              {viewModel.savedMessage && !viewModel.isEditing && <AppText accessibilityRole="alert" color="success" variant="captionStrong">{viewModel.savedMessage}</AppText>}
              {viewModel.isEditing ? <View style={styles.actions}>
                <AppButton disabled={viewModel.isSaving} label="Cancelar" onPress={viewModel.cancelEditing} style={styles.actionButton} variant="ghost" />
                <AppButton label="Salvar alterações" loading={viewModel.isSaving} onPress={viewModel.saveProfile} style={styles.actionButton} />
              </View> : <AppButton accessibilityHint="Abre o formulário de edição dos dados pessoais" label="Editar perfil" onPress={viewModel.editProfile} style={styles.editButton} variant="secondary" />}
            </AppCard>
          )}
        </ViewStateContent>
      </View>
    </AuthenticatedScreen>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <AppText color="muted" variant="caption">{label}</AppText>
      <AppText variant="captionStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: tokens.spacing.md,
    width: '100%',
  },
  actionButton: { flex: 1 },
  actions: { flexDirection: 'row', gap: tokens.spacing.sm, width: '100%' },
  centeredText: {
    textAlign: 'center',
  },
  copy: {
    alignItems: 'center',
    gap: tokens.spacing.xs,
    minWidth: 0,
    width: '100%',
  },
  details: {
    gap: tokens.spacing.md,
    width: '100%',
  },
  editButton: {
    width: '100%',
  },
  field: {
    gap: tokens.spacing.xs,
    minWidth: 0,
    width: '100%',
  },
});
