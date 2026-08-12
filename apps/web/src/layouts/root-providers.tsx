"use client";

import { AuthProvider } from "@/stores/auth-store";

export function RootProviders({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
