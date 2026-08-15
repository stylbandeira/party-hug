import { Alert } from 'react-native';

export function showUnavailableFeature(feature: string, message?: string) {
  Alert.alert(
    'Funcionalidade indisponível',
    message ?? `${feature} ainda não está disponível nesta versão do aplicativo.`,
  );
}
