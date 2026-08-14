import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { ApiAuthenticatedUserResponse } from "@/types/auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Sessão não autenticada." }, { status: 401 });

  try {
    const response = await authenticatedApiRequest<ApiAuthenticatedUserResponse>("/me", token);
    return NextResponse.json({
      profile: response.data.user_type,
      permissions: response.data.permissions,
      user: response.data.user,
      realUser: response.data.real_user,
      impersonation: response.data.impersonation,
    });
  } catch (error) {
    if (error instanceof UpstreamApiError && error.status === 401) cookieStore.delete(AUTH_COOKIE);
    const status = error instanceof UpstreamApiError ? error.status : 500;
    return NextResponse.json({ message: "Não foi possível validar sua sessão." }, { status });
  }
}
