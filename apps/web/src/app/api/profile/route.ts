import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { ProfileResponse, UpdateProfileRequest } from "@/types/profile";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type ProfileEnvelope = { data: ProfileResponse };

export async function GET() {
  return proxyProfileRequest("GET");
}

export async function PATCH(request: Request) {
  const payload = await request.json().catch(() => null) as UpdateProfileRequest | null;
  if (!payload) return NextResponse.json({ message: "Dados de perfil inválidos." }, { status: 400 });

  return proxyProfileRequest({ method: "PATCH", body: JSON.stringify(payload) });
}

async function proxyProfileRequest(request: RequestInit | string) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  try {
    const response = await authenticatedApiRequest<ProfileEnvelope>("/profile", token, request);
    return NextResponse.json(response.data);
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível acessar o perfil." }, { status: 500 });
  }
}
