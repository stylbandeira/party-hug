"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "../brand-logo";
import { ProtectedRoute } from "../auth/protected-route";
import { useAuth } from "../auth/auth-provider";

const profileNames = {
  admin: "Administrador",
  company: "Empresa",
  client: "Cliente",
};

export function DashboardSession() {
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
    <ProtectedRoute>
      {user && userType && (
        <main className="dashboard-shell">
          <header className="dashboard-header">
            <BrandLogo compact />
            <button className="secondary-button" type="button" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? "Saindo…" : "Sair"}
            </button>
          </header>
          <section className="dashboard-welcome">
            <p className="eyebrow">Painel Party Hug</p>
            <h1>Olá, {user.name}.</h1>
            <p>Sua autenticação está ativa e persistida com segurança.</p>
            <span className="profile-badge">{profileNames[userType]}</span>
          </section>
        </main>
      )}
    </ProtectedRoute>
  );
}
