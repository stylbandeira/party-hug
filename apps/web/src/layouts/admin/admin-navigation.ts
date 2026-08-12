import { APP_ROUTES } from "../../routes/app-routes";

export type AdminNavigationIcon = "home" | "calendar" | "history" | "reports" | "profile";

export const ADMIN_NAV_ITEMS = [
  { label: "Home", href: APP_ROUTES.admin, icon: "home" },
  { label: "Eventos", href: APP_ROUTES.adminEvents, icon: "calendar" },
  { label: "Histórico", href: APP_ROUTES.adminHistory, icon: "history" },
  { label: "Relatórios", href: APP_ROUTES.adminReports, icon: "reports" },
  { label: "Perfil", href: APP_ROUTES.adminProfile, icon: "profile" },
] as const satisfies ReadonlyArray<{
  label: string;
  href: string;
  icon: AdminNavigationIcon;
}>;
