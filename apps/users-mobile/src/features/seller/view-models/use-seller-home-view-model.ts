import { useCallback, useEffect, useState } from 'react';

import { dependencies } from '@/app-support/config/dependencies';
import type { SellerEstablishment, SellerEvent, SellerInvitation } from '@/features/seller/models/sale';

export function useSellerHomeViewModel() {
  const [establishments, setEstablishments] = useState<SellerEstablishment[]>([]);
  const [events, setEvents] = useState<SellerEvent[]>([]);
  const [invitations, setInvitations] = useState<SellerInvitation[]>([]);
  const [respondingId, setRespondingId] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();

  const load = useCallback(async () => {
    const service = dependencies.sellerService;
    if (!service) { setError('Configure a integração com a API para acessar o aplicativo.'); setIsLoading(false); return; }
    setError(undefined); setIsLoading(true);
    try {
      const [linkedEstablishments, linkedEvents, pendingInvitations] = await Promise.all([service.getEstablishments(), service.getEvents(), service.getInvitations()]);
      setEstablishments(linkedEstablishments); setEvents(linkedEvents); setInvitations(pendingInvitations);
    } catch { setError('Não foi possível carregar seus estabelecimentos e eventos. Verifique sua conexão.'); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  const respond = useCallback(async (invitationId: string, response: 'accepted' | 'rejected') => { const service = dependencies.sellerService; if (!service) return; setRespondingId(invitationId); setError(undefined); try { await service.respondToInvitation(invitationId, response); await load(); } catch { setError('Não foi possível responder ao convite. Talvez ele já tenha sido respondido.'); } finally { setRespondingId(undefined); } }, [load]);
  return { establishments, events, invitations, respondingId, error, isLoading, reload: load, respond };
}
