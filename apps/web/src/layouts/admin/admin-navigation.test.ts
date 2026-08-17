import { describe, expect, it } from "vitest";
import { APP_ROUTES } from "../../routes/app-routes";
import { ADMIN_NAV_ITEMS } from "./admin-navigation";

describe("admin navigation", () => {
  it("provides the complete initial menu with centralized routes", () => {
    expect(ADMIN_NAV_ITEMS.map(({ label, href }) => ({ label, href }))).toEqual([
      { label: "Home", href: APP_ROUTES.admin },
      { label: "Eventos", href: APP_ROUTES.adminEvents },
      { label: "Produtos", href: APP_ROUTES.adminProducts },
      { label: "Colaboradores", href: APP_ROUTES.adminSellers },
      { label: "Histórico", href: APP_ROUTES.adminHistory },
      { label: "Operações", href: APP_ROUTES.adminOperations },
      { label: "Relatórios", href: APP_ROUTES.adminReports },
      { label: "Perfil", href: APP_ROUTES.adminProfile },
    ]);
  });
});
