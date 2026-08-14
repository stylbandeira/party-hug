import type { ApiLoginResponse, ApiRegisterResponse, RegisterRequest } from "../../types/auth";

const apiUrl = process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL;

export class UpstreamApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message);
  }
}

export async function loginAtApi(email: string, password: string): Promise<ApiLoginResponse> {
  return upstreamRequest<ApiLoginResponse>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function registerAtApi(data: RegisterRequest): Promise<ApiRegisterResponse> {
  return upstreamRequest<ApiRegisterResponse>("/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function registerEstablishmentAtApi(data: unknown): Promise<ApiRegisterResponse> {
  return upstreamRequest<ApiRegisterResponse>("/establishments/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function authenticatedApiRequest<T>(path: string, token: string, request: RequestInit | string = "GET"): Promise<T> {
  const init = typeof request === "string" ? { method: request } : request;
  return upstreamRequest<T>(path, {
    ...init,
    headers: { Authorization: `Bearer ${token}` },
  });
}

async function upstreamRequest<T>(path: string, init: RequestInit): Promise<T> {
  if (!apiUrl) {
    throw new UpstreamApiError(503, "A API não está configurada neste ambiente.");
  }

  let response: Response;
  try {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
    response = await fetch(`${apiUrl}${path}`, {
      ...init,
      cache: "no-store",
      headers,
    });
  } catch {
    throw new UpstreamApiError(503, "Não foi possível conectar à API.");
  }

  const payload = await readJson(response);
  if (!response.ok) {
    const errorPayload = payload as { message?: string; errors?: Record<string, string[]> } | null;
    throw new UpstreamApiError(
      response.status,
      response.status === 401 ? "E-mail ou senha inválidos." : (errorPayload?.message ?? "Não foi possível concluir a solicitação."),
      errorPayload?.errors,
    );
  }

  return payload as T;
}

async function readJson(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  try {
    return await response.json();
  } catch {
    return null;
  }
}
