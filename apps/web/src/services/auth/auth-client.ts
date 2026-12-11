import { AUTH_API_ROUTES } from "../../routes/auth-routes";
import type { ApiRegisterResponse, AuthSession, RegisterRequest } from "../../types/auth";

export class AuthError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message);
  }
}

export const authClient = {
  login: (credentials: { email: string; password: string }) =>
    request<AuthSession>(AUTH_API_ROUTES.login, {
      method: "POST",
      body: JSON.stringify(credentials),
    }),
  register: (data: RegisterRequest) =>
    request<ApiRegisterResponse["data"]>(AUTH_API_ROUTES.register, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  session: () => request<AuthSession>(AUTH_API_ROUTES.session),
  logout: () => request<void>(AUTH_API_ROUTES.logout, { method: "POST" }),
  startImpersonation: (companyId: number) => request<void>(AUTH_API_ROUTES.impersonation, {
    method: "POST",
    body: JSON.stringify({ company_id: companyId }),
  }),
  stopImpersonation: () => request<void>(AUTH_API_ROUTES.impersonation, { method: "DELETE" }),
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    // The session changes immediately when an admin starts/stops representing
    // an establishment. Never let the browser reuse the previous profile.
    cache: "no-store",
    credentials: "same-origin",
    headers: { Accept: "application/json", "Content-Type": "application/json", ...init.headers },
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    throw new AuthError(
      response.status,
      payload?.message ?? "Não foi possível concluir a solicitação.",
      payload?.errors,
    );
  }

  return payload as T;
}
