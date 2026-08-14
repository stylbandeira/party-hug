import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
export async function POST(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value; if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  try { const response = await authenticatedApiRequest("/products/import", token, { method: "POST", body: await request.formData() }); return NextResponse.json(response); }
  catch (error) { return error instanceof UpstreamApiError ? NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status }) : NextResponse.json({ message: "Falha ao importar CSV." }, { status: 500 }); }
}
