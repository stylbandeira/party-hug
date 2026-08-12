"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { isProfileAllowed } from "@/features/auth/authorization";
import { useAuth } from "@/hooks/use-auth";
import type { UserProfile } from "@/types/auth";

type ProtectedRouteProps = {
  children: React.ReactNode;
  allowedProfiles?: readonly UserProfile[];
};

export function ProtectedRoute({ children, allowedProfiles }: ProtectedRouteProps) {
  const { status, userType } = useAuth();
  const router = useRouter();
  const hasAllowedProfile = isProfileAllowed(userType, allowedProfiles);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/");
    if (status === "authenticated" && !hasAllowedProfile) router.replace("/dashboard");
  }, [hasAllowedProfile, router, status]);

  if (status !== "authenticated" || !hasAllowedProfile) {
    return <main className="session-loading" role="status">Validando sua sessão…</main>;
  }

  return children;
}
