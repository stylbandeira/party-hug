import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { CreateEventRequest, EventListResponse, EventResponse } from "@/types/event";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  try {
    const response = await authenticatedApiRequest<EventListResponse>("/events?per_page=100", token);
    return NextResponse.json(response.data);
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível carregar os eventos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  try {
    const body = await request.json() as CreateEventRequest;
    const response = await authenticatedApiRequest<{ data: EventResponse }>("/events", token, {
      method: "POST",
      body: JSON.stringify(body),
    });
    return NextResponse.json(response.data, { status: 201 });
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Dados do evento inválidos." }, { status: 400 });
  }
}
