export const APP_ROUTES = {
  admin: "/admin",
  adminEvents: "/admin/eventos",
  adminNewEvent: "/admin/eventos/novo",
  adminHistory: "/admin/historico",
  adminReports: "/admin/relatorios",
  adminOperations: "/admin/operacoes",
  adminProducts: "/admin/produtos",
  adminCompanies: "/admin/estabelecimentos",
  adminSellers: "/admin/vendedores",
  adminProfile: "/admin/perfil",
  dashboard: "/dashboard",
  landing: "/",
  login: "/entrar",
  register: "/cadastro",
} as const;

export const adminEventDetailsRoute = (eventId: number | string) => `/admin/eventos/${eventId}`;
export const historicalEventDetailsRoute = (eventId: number | string) => `/historico/eventos/${eventId}`;
export const adminEventCardsRoute = (eventId: number | string) => `/admin/eventos/${eventId}/cartoes`;
export const adminEventSalesRoute = (eventId: number | string) => `/admin/eventos/${eventId}/vendas`;
export const adminEventTicketsRoute = (eventId: number | string) => `/admin/eventos/${eventId}/ingressos`;
export const adminEventReportsRoute = (eventId: number | string) => `/admin/eventos/${eventId}/relatorios`;
export const adminCardDetailsRoute = (cardId: number | string) => `/admin/cartoes/${cardId}`;
