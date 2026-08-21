import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(_: Request, { params }: { params: Promise<{ eventId: string }> }) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  try {
    const { eventId } = await params;
    const response = await authenticatedApiRequest<{ data: unknown }>(`/events/${eventId}/publish`, token, { method: "POST" });
    return NextResponse.json(response.data);
  } catch (error) {
    return error instanceof UpstreamApiError
      ? NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status })
      : NextResponse.json({ message: "Não foi possível publicar o evento." }, { status: 500 });
  }
}
