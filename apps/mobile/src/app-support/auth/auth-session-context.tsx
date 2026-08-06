import { createContext, type PropsWithChildren, useContext, useMemo, useState } from 'react';

import type { AuthSession } from '@/features/auth/models/auth';

type AuthSessionContextValue = {
  session?: AuthSession;
  signIn: (session: AuthSession) => void;
  signOut: () => void;
};

const AuthSessionContext = createContext<AuthSessionContextValue | undefined>(undefined);

export function AuthSessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession>();
  const value = useMemo(
    () => ({ session, signIn: setSession, signOut: () => setSession(undefined) }),
    [session],
  );

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession() {
  const context = useContext(AuthSessionContext);

  if (!context) throw new Error('useAuthSession must be used inside AuthSessionProvider.');

  return context;
}
