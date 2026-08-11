"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { isProfileAllowed } from "@/lib/auth/authorization";
import type { UserProfile } from "@/lib/auth/types";
import { useAuth } from "./auth-provider";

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
