import { Alert } from 'react-native';

export function showUnavailableFeature(feature: string) {
  Alert.alert(
    'Funcionalidade indisponível',
    `${feature} ainda não está disponível nesta versão do aplicativo.`,
  );
}
