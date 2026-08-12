import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { TicketSalesSummaryResponse } from "@/types/event";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(_request: Request, { params }: { params: Promise<{ eventId: string }> }) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  const { eventId } = await params;
  if (!/^\d+$/.test(eventId)) return NextResponse.json({ message: "Evento inválido." }, { status: 400 });
  try {
    const response = await authenticatedApiRequest<{ data: TicketSalesSummaryResponse[] }>(`/events/${eventId}/ticket-summary`, token);
    return NextResponse.json(response.data);
  } catch (error) {
    if (error instanceof UpstreamApiError) return NextResponse.json({ message: error.message }, { status: error.status });
    return NextResponse.json({ message: "Não foi possível carregar os ingressos." }, { status: 500 });
  }
}
