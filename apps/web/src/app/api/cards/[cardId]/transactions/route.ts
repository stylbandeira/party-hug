import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { ConsumptionTransactionListResponse } from "@/types/consumption-card";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ cardId: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  const { cardId } = await params;
  if (!/^\d+$/.test(cardId)) return NextResponse.json({ message: "Cartão inválido." }, { status: 400 });

  try {
    const response = await authenticatedApiRequest<ConsumptionTransactionListResponse>(`/cards/${cardId}/transactions?per_page=100`, token);
    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível carregar o consumo." }, { status: 500 });
  }
}
