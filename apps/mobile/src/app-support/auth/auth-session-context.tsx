import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { dependencies } from '@/app-support/config/dependencies';
import type { AuthSession } from '@/features/auth/models/auth';

type AuthSessionContextValue = {
  isLoading: boolean;
  session?: AuthSession;
  signIn: (session: AuthSession) => void;
  signOut: () => Promise<void>;
};

const AuthSessionContext = createContext<AuthSessionContextValue | undefined>(undefined);

export function AuthSessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    dependencies.authService
      .restoreSession()
      .then((restoredSession) => {
        if (active) setSession(restoredSession);
      })
      .catch(() => {
        if (active) setSession(undefined);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await dependencies.authService.logout();
    } catch {
      // Local cleanup must still sign the user out when storage is unavailable.
    } finally {
      setSession(undefined);
    }
  }, []);

  const value = useMemo(
    () => ({ isLoading, session, signIn: setSession, signOut }),
    [isLoading, session, signOut],
  );

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession() {
  const context = useContext(AuthSessionContext);

  if (!context) throw new Error('useAuthSession must be used inside AuthSessionProvider.');

  return context;
}
