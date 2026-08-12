import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { EventResponse } from "@/types/event";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ eventId: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  const { eventId } = await params;
  if (!/^\d+$/.test(eventId)) return NextResponse.json({ message: "Evento inválido." }, { status: 400 });

  try {
    const response = await authenticatedApiRequest<{ data: EventResponse }>(`/events/${eventId}`, token);
    return NextResponse.json(response.data);
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível carregar o evento." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  const { eventId } = await params;
  if (!/^\d+$/.test(eventId)) return NextResponse.json({ message: "Evento inválido." }, { status: 400 });

  try {
    await authenticatedApiRequest<void>(`/events/${eventId}`, token, "DELETE");
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível excluir o evento." }, { status: 500 });
  }
}
