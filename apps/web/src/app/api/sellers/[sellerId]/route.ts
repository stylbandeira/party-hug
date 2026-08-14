import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
export async function PATCH(request: Request, { params }: { params: Promise<{ sellerId: string }> }) { const token = (await cookies()).get(AUTH_COOKIE)?.value; if (!token) return NextResponse.json({}, { status: 401 }); try { const { sellerId } = await params; return NextResponse.json(await authenticatedApiRequest(`/sellers/${sellerId}`, token, { method: "PATCH", body: await request.text() })); } catch (e) { return e instanceof UpstreamApiError ? NextResponse.json({ message: e.message, errors: e.errors }, { status: e.status }) : NextResponse.json({ message: "Não foi possível atualizar o vendedor." }, { status: 500 }); } }
