"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { useAuth } from "@/hooks/use-auth";
import { APP_ROUTES } from "@/routes/app-routes";
import type { UserProfile } from "@/types/auth";

const profileNames = {
  admin: "Administrador",
  company: "Empresa",
  seller: "Vendedor",
  client: "Cliente",
};

const adminProfiles: readonly UserProfile[] = ["admin"];

export function DashboardSession({ adminOnly = false }: { adminOnly?: boolean }) {
  const router = useRouter();
  const { user, userType, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (adminOnly || !userType) return;

    if (userType === "admin") {
      router.replace(APP_ROUTES.adminCompanies);
    } else if (userType === "company") {
      router.replace(APP_ROUTES.admin);
    }
  }, [adminOnly, router, userType]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      router.replace(APP_ROUTES.login);
      router.refresh();
    }
  };

  return (
    <ProtectedRoute allowedProfiles={adminOnly ? adminProfiles : undefined}>
      {user && userType && userType !== "admin" && userType !== "company" && (
        <main className="dashboard-shell">
          <header className="dashboard-header">
            <BrandLogo compact />
            <button className="secondary-button" type="button" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? "Saindo…" : "Sair"}
            </button>
          </header>
          <section className="dashboard-welcome">
            <p className="eyebrow">{adminOnly ? "Painel administrativo" : "Painel Party Hug"}</p>
            <h1>Olá, {user.name}.</h1>
            <p>{adminOnly ? "Acesso administrativo autorizado." : "Sua autenticação está ativa e persistida com segurança."}</p>
            <span className="profile-badge">{profileNames[userType]}</span>
          </section>
        </main>
      )}
    </ProtectedRoute>
  );
}
