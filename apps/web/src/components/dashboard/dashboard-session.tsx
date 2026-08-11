"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "../brand-logo";
import { ProtectedRoute } from "../auth/protected-route";
import { useAuth } from "../auth/auth-provider";
import type { UserProfile } from "@/lib/auth/types";

const profileNames = {
  admin: "Administrador",
  company: "Empresa",
  client: "Cliente",
};

const adminProfiles: readonly UserProfile[] = ["admin"];

export function DashboardSession({ adminOnly = false }: { adminOnly?: boolean }) {
  const router = useRouter();
  const { user, userType, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      router.replace("/");
      router.refresh();
    }
  };

  return (
    <ProtectedRoute allowedProfiles={adminOnly ? adminProfiles : undefined}>
      {user && userType && (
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
