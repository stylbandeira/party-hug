"use client";

import { authClient } from "@/services/auth/auth-client";
import type { AuthenticatedUser, AuthSession, ImpersonationState, UserProfile } from "@/types/auth";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type AuthenticationStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  user: AuthenticatedUser | null;
  realUser: AuthenticatedUser | null;
  impersonation: ImpersonationState;
  userType: UserProfile | null;
  permissions: readonly string[];
  status: AuthenticationStatus;
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<AuthSession>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  stopImpersonation: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [status, setStatus] = useState<AuthenticationStatus>("loading");

  const refreshSession = useCallback(async () => {
    try {
      const currentSession = await authClient.session();
      setSession(currentSession);
      setStatus("authenticated");
    } catch {
      setSession(null);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    let active = true;

    authClient.session()
      .then((currentSession) => {
        if (!active) return;
        setSession(currentSession);
        setStatus("authenticated");
      })
      .catch(() => {
        if (!active) return;
        setSession(null);
        setStatus("unauthenticated");
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials: { email: string; password: string }) => {
    const authenticatedSession = await authClient.login(credentials);
    setSession(authenticatedSession);
    setStatus("authenticated");
    return authenticatedSession;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.logout();
    } finally {
      setSession(null);
      setStatus("unauthenticated");
    }
  }, []);

  const stopImpersonation = useCallback(async () => {
    await authClient.stopImpersonation();
    await refreshSession();
  }, [refreshSession]);

  const value = useMemo<AuthContextValue>(() => ({
    user: session?.user ?? null,
    realUser: session?.realUser ?? null,
    impersonation: session?.impersonation ?? { active: false, company: null, started_at: null },
    userType: session?.profile ?? null,
    permissions: session?.permissions ?? [],
    status,
    isAuthenticated: status === "authenticated",
    login,
    logout,
    refreshSession,
    stopImpersonation,
  }), [login, logout, refreshSession, session, status, stopImpersonation]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
