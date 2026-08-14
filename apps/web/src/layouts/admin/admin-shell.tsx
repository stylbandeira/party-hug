"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { useAuth } from "@/hooks/use-auth";
import { APP_ROUTES } from "@/routes/app-routes";
import { AdminIcon } from "./admin-icon";
import { adminNavigationFor } from "./admin-navigation";

const managementProfiles = ["admin", "company"] as const;

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? APP_ROUTES.admin;
  const navigationPath = pathname.startsWith("/historico") ? APP_ROUTES.adminHistory : pathname;
  const router = useRouter();
  const { user, realUser, impersonation, logout, stopImpersonation } = useAuth();
  const navigationItems = adminNavigationFor(user?.user_type ?? "company");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setUserMenuOpen(false);
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  useEffect(() => {
    if (user?.user_type === "admin" && !pathname.startsWith(APP_ROUTES.adminCompanies) && !pathname.startsWith(APP_ROUTES.adminSellers) && !pathname.startsWith(APP_ROUTES.adminProfile)) {
      router.replace(APP_ROUTES.adminCompanies);
    }
  }, [pathname, router, user?.user_type]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      router.replace(APP_ROUTES.login);
      router.refresh();
    }
  };

  const handleStopImpersonation = async () => {
    setLoggingOut(true);
    try {
      await stopImpersonation();
      router.replace(APP_ROUTES.adminCompanies);
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <ProtectedRoute allowedProfiles={managementProfiles}>
      {user && (
        <div className="admin-shell">
          <button
            className="admin-backdrop"
            data-visible={drawerOpen}
            aria-label="Fechar menu"
            type="button"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="admin-sidebar" data-open={drawerOpen} aria-label="Navegação administrativa">
            <div className="admin-sidebar__brand">
              <BrandLogo compact />
              <button className="admin-icon-button admin-sidebar__close" type="button" aria-label="Fechar menu" onClick={() => setDrawerOpen(false)}>
                <AdminIcon name="close" />
              </button>
            </div>
            <nav className="admin-nav">
              {navigationItems.map((item) => {
                const active = item.href === APP_ROUTES.admin
                  ? navigationPath === item.href
                  : navigationPath.startsWith(item.href);
                return (
                  <Link key={item.href} href={item.href} className="admin-nav__link" aria-current={active ? "page" : undefined} onClick={() => setDrawerOpen(false)}>
                    <AdminIcon name={item.icon} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="admin-sidebar__footer">
              <span>Party Hug Admin</span>
              <small>Gestão inteligente de eventos</small>
            </div>
          </aside>

          <div className="admin-workspace">
            {impersonation.active && (
              <div className="impersonation-banner" role="status">
                <div><strong>Modo de representação ativo</strong><span>Você está acessando o ambiente de {impersonation.company?.name ?? user.name} como {realUser?.name ?? "administrador"}.</span></div>
                <Button type="button" variant="ghost" disabled={loggingOut} onClick={() => void handleStopImpersonation()}>Retornar ao painel administrativo</Button>
              </div>
            )}
            <header className="admin-header">
              <button className="admin-icon-button admin-menu-button" type="button" aria-label="Abrir menu" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}>
                <AdminIcon name="menu" />
              </button>
              <div className="admin-header__context">
                <span>Painel administrativo</span>
                <strong>{navigationItems.find((item) => item.href === navigationPath || (item.href !== APP_ROUTES.admin && navigationPath.startsWith(item.href)))?.label ?? "Party Hug"}</strong>
              </div>
              <ThemeToggle />
              <div className="admin-user" ref={userMenuRef}>
                <button className="admin-user__trigger" type="button" aria-haspopup="menu" aria-expanded={userMenuOpen} onClick={() => setUserMenuOpen((open) => !open)}>
                  <span className="admin-avatar" aria-hidden="true">{initials(user.name)}</span>
                  <span className="admin-user__identity"><strong>{realUser?.name ?? user.name}</strong><small>{impersonation.active ? `Representando ${user.name}` : user.user_type === "admin" ? "Administrador" : "Estabelecimento"}</small></span>
                  <AdminIcon name="chevron" />
                </button>
                {userMenuOpen && (
                  <div className="admin-user-menu" role="menu">
                    <div className="admin-user-menu__summary"><strong>{user.name}</strong><span>{user.email}</span></div>
                    <Link href={APP_ROUTES.adminProfile} role="menuitem" onClick={() => setUserMenuOpen(false)}><AdminIcon name="profile" /> Meu perfil</Link>
                    <button role="menuitem" type="button" onClick={handleLogout} disabled={loggingOut}>
                      <AdminIcon name="logout" /> {loggingOut ? "Saindo…" : "Sair"}
                    </button>
                  </div>
                )}
              </div>
            </header>
            <main className="admin-content">{children}</main>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}
