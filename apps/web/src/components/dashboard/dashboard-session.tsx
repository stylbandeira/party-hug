"use client";

import { authClient } from "@/lib/auth/client";
import type { AuthSession } from "@/lib/auth/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "../brand-logo";

const profileNames = {
  admin: "Administrador",
  company: "Empresa",
  client: "Cliente",
};

export function DashboardSession() {
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    authClient.session()
      .then(setSession)
      .catch(() => router.replace("/"));
  }, [router]);

  const logout = async () => {
    setLoggingOut(true);
    try {
      await authClient.logout();
    } finally {
      router.replace("/");
      router.refresh();
    }
  };

  if (!session) {
    return <main className="session-loading" role="status">Validando sua sessão…</main>;
  }

  return (
    <main className="dashboard-shell">
      <header className="dashboard-header">
        <BrandLogo compact />
        <button className="secondary-button" type="button" onClick={logout} disabled={loggingOut}>
          {loggingOut ? "Saindo…" : "Sair"}
        </button>
      </header>
      <section className="dashboard-welcome">
        <p className="eyebrow">Painel Party Hug</p>
        <h1>Olá, {session.user.name}.</h1>
        <p>Sua autenticação está ativa e persistida com segurança.</p>
        <span className="profile-badge">{profileNames[session.profile]}</span>
      </section>
    </main>
  );
}
