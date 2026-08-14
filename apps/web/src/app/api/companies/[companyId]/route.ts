import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
export async function PATCH(request: Request, { params }: { params: Promise<{ companyId: string }> }) { const token = (await cookies()).get(AUTH_COOKIE)?.value; if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 }); try { const { companyId } = await params; const response = await authenticatedApiRequest(`/companies/${companyId}`, token, { method: "PATCH", body: await request.text() }); return NextResponse.json(response); } catch (e) { return e instanceof UpstreamApiError ? NextResponse.json({ message: e.message, errors: e.errors }, { status: e.status }) : NextResponse.json({ message: "Não foi possível atualizar o estabelecimento." }, { status: 500 }); } }
