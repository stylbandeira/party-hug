import { Alert, StyleSheet, View } from 'react-native';

import { useAuthSession } from '@/app-support/auth/auth-session-context';
import { type Href, useRouter } from 'expo-router';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { ThemedText } from '@/components/ui/themed-text';
import { theme as tokens } from '@/core/theme/theme';
import { useSellerHomeViewModel } from '@/features/seller/view-models/use-seller-home-view-model';

export function SellerHomeView() {
  const router = useRouter();
  const { session, signOut } = useAuthSession();
  const viewModel = useSellerHomeViewModel();
  return <AuthenticatedScreen contentContainerStyle={styles.screen} subtitle="Operação do vendedor">
    <View style={styles.header}><View><ThemedText type="small" themeColor="muted">PARTY HUG VENDEDOR</ThemedText><ThemedText type="title">Olá, {session?.user.name}</ThemedText></View><AppButton label="Sair" variant="ghost" onPress={() => void signOut()} /></View>
    {viewModel.isLoading ? <LoadingIndicator label="Carregando sua operação…" /> : <>
      {viewModel.error && <AppCard style={styles.card}><ThemedText accessibilityRole="alert" themeColor="danger">{viewModel.error}</ThemedText><AppButton label="Tentar novamente" onPress={() => void viewModel.reload()} /></AppCard>}
      {viewModel.invitations.length > 0 && <View style={styles.section}><ThemedText type="subtitle">Convites pendentes</ThemedText>{viewModel.invitations.map(invitation => <AppCard key={invitation.id} variant="outlined"><ThemedText type="small" themeColor="muted">CONVITE DE ESTABELECIMENTO</ThemedText><ThemedText type="subtitle">{invitation.company.name}</ThemedText>{invitation.event && <ThemedText themeColor="muted">Evento: {invitation.event.name}</ThemedText>}<View style={styles.actions}><AppButton label="Recusar" variant="danger" loading={viewModel.respondingId === invitation.id} onPress={() => Alert.alert('Recusar convite?', `Você não será adicionado à equipe de ${invitation.company.name}.`, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Recusar', style: 'destructive', onPress: () => void viewModel.respond(invitation.id, 'rejected') }])}/><AppButton label="Aceitar" loading={viewModel.respondingId === invitation.id} onPress={() => Alert.alert('Aceitar convite?', `Você passará a fazer parte da equipe de ${invitation.company.name}.`, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Aceitar', onPress: () => void viewModel.respond(invitation.id, 'accepted') }])}/></View></AppCard>)}</View>}
      <AppCard style={styles.card}><ThemedText type="small" themeColor="muted">ESTABELECIMENTO</ThemedText>{viewModel.establishments.length ? viewModel.establishments.map(item => <ThemedText key={item.id} type="subtitle">{item.name}</ThemedText>) : <ThemedText themeColor="muted">Nenhum estabelecimento vinculado.</ThemedText>}</AppCard>
      <AppButton accessibilityLabel="Vender produtos" label="Vender produtos" onPress={() => router.push('/events' as Href)} />
      <View style={styles.section}><ThemedText type="subtitle">Seus eventos</ThemedText>{viewModel.events.length ? viewModel.events.map(event => <AppCard key={event.id} variant="outlined"><ThemedText type="smallBold">{event.name}</ThemedText><ThemedText type="small" themeColor="muted">{event.starts_at ? new Date(event.starts_at).toLocaleString('pt-BR') : 'Data a definir'}</ThemedText></AppCard>) : <AppCard variant="outlined"><ThemedText themeColor="muted">Nenhum evento disponível no momento.</ThemedText></AppCard>}</View>
    </>}
  </AuthenticatedScreen>;
}

const styles = StyleSheet.create({ screen: { flexGrow: 1, gap: tokens.spacing.lg, padding: tokens.spacing.lg, paddingBottom: tokens.spacing.xxl }, header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: tokens.spacing.md }, card: { gap: tokens.spacing.md }, section: { gap: tokens.spacing.md }, actions: { flexDirection: 'row', gap: tokens.spacing.sm, justifyContent: 'flex-end' } });
