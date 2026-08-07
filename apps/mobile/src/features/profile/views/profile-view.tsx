import { StyleSheet, View } from 'react-native';

import { ViewStateContent } from '@/components/feedback/view-state-content';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { AppAvatar } from '@/components/ui/app-avatar';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { AppText } from '@/components/ui/app-text';
import { Divider } from '@/components/ui/divider';
import { showUnavailableFeature } from '@/core/presentation/show-unavailable-feature';
import { theme as tokens } from '@/core/theme/theme';
import { useProfileViewModel } from '@/features/profile/view-models/use-profile-view-model';

const PROFILE_EDITING_ENABLED = false;

export function ProfileView() {
  const viewModel = useProfileViewModel();

  return (
    <AuthenticatedScreen contentContainerStyle={styles.screen} subtitle="Sua conta">
      <View style={styles.content}>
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
              <View style={styles.details}>
                <ProfileField label="Telefone" value={viewModel.profile.phone} />
                <ProfileField label="CPF" value={viewModel.profile.cpf} />
                {viewModel.profile.birthDate && (
                  <ProfileField
                    label="Data de nascimento"
                    value={viewModel.profile.birthDate}
                  />
                )}
              </View>
              <Divider />
              <AppButton
                accessibilityHint="Funcionalidade desativada nesta versão"
                label="Editar perfil · Em breve"
                onPress={() => {
                  if (!PROFILE_EDITING_ENABLED) {
                    showUnavailableFeature(
                      'A edição de perfil.',
                      'Edição de perfil disponível em breve.',
                    );
                  }
                }}
                style={styles.editButton}
                variant="secondary"
              />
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
  content: {
    flex: 1,
    gap: tokens.spacing.lg,
    paddingHorizontal: tokens.spacing.md,
    paddingTop: tokens.spacing.xl,
  },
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
  screen: {
    flexGrow: 1,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.lg,
  },
});
