export const APP_ROUTES = {
  admin: "/admin",
  adminEvents: "/admin/eventos",
  adminNewEvent: "/admin/eventos/novo",
  adminHistory: "/admin/historico",
  adminReports: "/admin/relatorios",
  adminProfile: "/admin/perfil",
  dashboard: "/dashboard",
  login: "/",
  register: "/cadastro",
} as const;

export const adminEventDetailsRoute = (eventId: number | string) => `/admin/eventos/${eventId}`;
export const historicalEventDetailsRoute = (eventId: number | string) => `/historico/eventos/${eventId}`;
export const adminEventCardsRoute = (eventId: number | string) => `/admin/eventos/${eventId}/cartoes`;
export const adminCardDetailsRoute = (cardId: number | string) => `/admin/cartoes/${cardId}`;
