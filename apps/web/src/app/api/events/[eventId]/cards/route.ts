import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { ConsumptionCardListResponse } from "@/types/consumption-card";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ eventId: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  const { eventId } = await params;
  if (!/^\d+$/.test(eventId)) return NextResponse.json({ message: "Evento inválido." }, { status: 400 });

  const page = new URL(request.url).searchParams.get("page") ?? "1";
  if (!/^\d+$/.test(page) || Number(page) < 1) return NextResponse.json({ message: "Página inválida." }, { status: 400 });

  try {
    const search = new URL(request.url).searchParams.get("search")?.trim() ?? "";
    const query = new URLSearchParams({ page, per_page: "15" });
    if (search) query.set("search", search);
    const response = await authenticatedApiRequest<ConsumptionCardListResponse>(`/events/${eventId}/cards?${query.toString()}`, token);
    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível carregar os cartões." }, { status: 500 });
  }
}
