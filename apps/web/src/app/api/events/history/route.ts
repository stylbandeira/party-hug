import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { EventHistoryListResponse } from "@/types/event";
import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  try {
    const query = request.nextUrl.searchParams.toString();
    const response = await authenticatedApiRequest<EventHistoryListResponse>(`/events/history${query ? `?${query}` : ""}`, token);
    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível carregar o histórico." }, { status: 500 });
  }
}
