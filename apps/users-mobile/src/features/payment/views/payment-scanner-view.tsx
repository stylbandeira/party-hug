import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { ROUTES } from '@/app-support/navigation/routes';
import { BackButton } from '@/components/navigation/back-button';
import { AppButton } from '@/components/ui/app-button';
import { AppText } from '@/components/ui/app-text';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import { parsePartyHugCheckoutQr } from '@/features/payment/models/checkout';

export function PaymentScannerView() {
  const router = useRouter();
  const colors = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const processingRef = useRef(false);
  const [scanning, setScanning] = useState(true);
  const [error, setError] = useState<string>();

  if (!permission) return <View style={styles.center}><LoadingIndicator /></View>;
  if (!permission.granted) {
    return (
      <View style={[styles.permission, { backgroundColor: colors.background }]}>
        <BackButton />
        <AppText variant="subtitle">Acesso à câmera</AppText>
        <AppText>Precisamos da câmera para ler o QR Code do vendedor. Você pode habilitá-la nas configurações do aparelho.</AppText>
        <AppButton label={permission.canAskAgain ? 'Permitir câmera' : 'Abrir configurações'} onPress={() => permission.canAskAgain ? requestPermission() : Linking.openSettings()} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <CameraView
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        facing="back"
        onBarcodeScanned={!scanning ? undefined : ({ data }) => {
          if (processingRef.current) return;
          processingRef.current = true;
          setScanning(false);
          const token = parsePartyHugCheckoutQr(data);
          if (!token) {
            setError('QR Code inválido. Leia um código de pagamento Party Hug.');
            return;
          }
          router.replace(ROUTES.paymentConfirmation({ token }));
        }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.header}><BackButton /></View>
      <View style={styles.guide}><View style={styles.frame} /></View>
      <View style={[styles.instructions, { backgroundColor: colors.surface }]}>
        <AppText variant="captionStrong">Aponte para o QR Code apresentado pelo vendedor</AppText>
        {error && <AppText color="danger">{error}</AppText>}
        {error && <AppButton label="Ler outro código" onPress={() => { processingRef.current = false; setScanning(true); setError(undefined); }} variant="secondary" />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  container: { flex: 1 },
  frame: { borderColor: 'white', borderRadius: tokens.borderRadius.md, borderWidth: 3, height: 240, width: 240 },
  guide: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  header: { paddingHorizontal: tokens.spacing.md, paddingTop: tokens.spacing.xxl },
  instructions: { gap: tokens.spacing.sm, margin: tokens.spacing.md, padding: tokens.spacing.md, borderRadius: tokens.borderRadius.md },
  permission: { flex: 1, gap: tokens.spacing.lg, justifyContent: 'center', padding: tokens.spacing.lg },
});
