import { APP_ROUTES } from "../../routes/app-routes";

import type { UserProfile } from "@/types/auth";

export type AdminNavigationIcon = "home" | "calendar" | "products" | "companies" | "sellers" | "history" | "operations" | "reports" | "profile";

export const ADMIN_NAV_ITEMS = [
  { label: "Home", href: APP_ROUTES.admin, icon: "home" },
  { label: "Eventos", href: APP_ROUTES.adminEvents, icon: "calendar" },
  { label: "Produtos", href: APP_ROUTES.adminProducts, icon: "products" },
  { label: "Colaboradores", href: APP_ROUTES.adminSellers, icon: "sellers" },
  { label: "Histórico", href: APP_ROUTES.adminHistory, icon: "history" },
  { label: "Operações", href: APP_ROUTES.adminOperations, icon: "operations" },
  { label: "Relatórios", href: APP_ROUTES.adminReports, icon: "reports" },
  { label: "Perfil", href: APP_ROUTES.adminProfile, icon: "profile" },
] as const satisfies ReadonlyArray<{
  label: string;
  href: string;
  icon: AdminNavigationIcon;
}>;

export const PLATFORM_ADMIN_NAV_ITEMS = [
  { label: "Estabelecimentos", href: APP_ROUTES.adminCompanies, icon: "companies" },
  { label: "Vendedores", href: APP_ROUTES.adminSellers, icon: "sellers" },
  { label: "Perfil", href: APP_ROUTES.adminProfile, icon: "profile" },
] as const;

export function adminNavigationFor(profile: UserProfile) {
  return profile === "admin" ? PLATFORM_ADMIN_NAV_ITEMS : ADMIN_NAV_ITEMS;
}
