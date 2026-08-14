export const AUTH_COOKIE = "party_hug_session";

export const AUTH_API_ROUTES = {
  login: "/api/auth/login",
  logout: "/api/auth/logout",
  register: "/api/auth/register",
  session: "/api/auth/session",
  impersonation: "/api/auth/impersonation",
} as const;
