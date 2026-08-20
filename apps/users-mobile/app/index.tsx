import { useQuery } from '@tanstack/react-query';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { apiFetch } from '../lib/api';

type Health = {
  service: string;
  status: string;
  timestamp: string;
};

export default function Home() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => apiFetch<Health>('/health'),
  });

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>PLATAFORMA PARA EVENTOS</Text>
      <Text style={styles.title}>Party Hug</Text>
      <Text style={styles.description}>
        App criado automaticamente pelo Docker.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Conexão com a API</Text>
        {health.isPending && <ActivityIndicator />}
        {health.isError && <Text>API indisponível.</Text>}
        {health.data && <Text>Status: {health.data.status}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#fff',
  },
  eyebrow: {
    fontSize: 12,
    letterSpacing: 2,
    color: '#737373',
  },
  title: {
    marginTop: 12,
    fontSize: 48,
    fontWeight: '700',
  },
  description: {
    marginTop: 16,
    fontSize: 17,
    color: '#525252',
  },
  card: {
    marginTop: 40,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 16,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
});
