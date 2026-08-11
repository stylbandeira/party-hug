import type { AuthSession } from "./types";

export class AuthError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export const authClient = {
  login: (credentials: { email: string; password: string }) =>
    request<AuthSession>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),
  session: () => request<AuthSession>("/api/auth/session"),
  logout: () => request<void>("/api/auth/logout", { method: "POST" }),
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: { Accept: "application/json", "Content-Type": "application/json", ...init.headers },
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    throw new AuthError(response.status, payload?.message ?? "Não foi possível concluir a solicitação.");
  }

  return payload as T;
}
