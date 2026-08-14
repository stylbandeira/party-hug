import { useCallback, useEffect, useState } from 'react';

import { dependencies } from '@/app-support/config/dependencies';
import type { SellerEstablishment, SellerEvent } from '@/features/seller/models/sale';

export function useSellerHomeViewModel() {
  const [establishments, setEstablishments] = useState<SellerEstablishment[]>([]);
  const [events, setEvents] = useState<SellerEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();

  const load = useCallback(async () => {
    const service = dependencies.sellerService;
    if (!service) { setError('Configure a integração com a API para acessar o aplicativo.'); setIsLoading(false); return; }
    setError(undefined); setIsLoading(true);
    try {
      const [linkedEstablishments, linkedEvents] = await Promise.all([service.getEstablishments(), service.getEvents()]);
      setEstablishments(linkedEstablishments); setEvents(linkedEvents);
    } catch { setError('Não foi possível carregar seus estabelecimentos e eventos. Verifique sua conexão.'); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  return { establishments, events, error, isLoading, reload: load };
}
