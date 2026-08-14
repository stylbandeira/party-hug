import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { Product } from "@/types/product";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

async function token() { return (await cookies()).get(AUTH_COOKIE)?.value; }
function failure(error: unknown) { return error instanceof UpstreamApiError ? NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status }) : NextResponse.json({ message: "Não foi possível processar os produtos." }, { status: 500 }); }
export async function GET() {
  const auth = await token(); if (!auth) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  try { const response = await authenticatedApiRequest<{ data: Product[] }>("/products?per_page=100", auth); return NextResponse.json(response.data); } catch (error) { return failure(error); }
}
export async function POST(request: Request) {
  const auth = await token(); if (!auth) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  try { const response = await authenticatedApiRequest<{ data: Product }>("/products", auth, { method: "POST", body: await request.text() }); return NextResponse.json(response.data, { status: 201 }); } catch (error) { return failure(error); }
}
