import { PROFILE_API_ROUTE } from "../../routes/profile-routes";
import type { ProfileResponse, UpdateProfileRequest } from "../../types/profile";

export class ProfileApiError extends Error {
  constructor(public readonly status: number, message: string, public readonly errors?: Record<string, string[]>) {
    super(message);
  }
}

export const profileClient = {
  show: () => request<ProfileResponse>(PROFILE_API_ROUTE, { method: "GET" }),
  update: (data: UpdateProfileRequest) => request<ProfileResponse>(PROFILE_API_ROUTE, { method: "PATCH", body: JSON.stringify(data) }),
};

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: { Accept: "application/json", "Content-Type": "application/json", ...init.headers },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new ProfileApiError(response.status, payload?.message ?? "Não foi possível concluir a solicitação.", payload?.errors);
  return payload as T;
}
