import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { AuthenticatedUser } from "@/types/auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
const fail = (e: unknown) => e instanceof UpstreamApiError ? NextResponse.json({ message: e.message, errors: e.errors }, { status: e.status }) : NextResponse.json({ message: "Não foi possível administrar vendedores." }, { status: 500 });
export async function GET() { const token = (await cookies()).get(AUTH_COOKIE)?.value; if (!token) return NextResponse.json({}, { status: 401 }); try { const response = await authenticatedApiRequest<{ data: AuthenticatedUser[] }>("/sellers", token); return NextResponse.json(response.data); } catch (e) { return fail(e); } }
export async function POST(request: Request) { const token = (await cookies()).get(AUTH_COOKIE)?.value; if (!token) return NextResponse.json({}, { status: 401 }); try { const response = await authenticatedApiRequest<{ data: AuthenticatedUser }>("/sellers", token, { method: "POST", body: await request.text() }); return NextResponse.json(response.data, { status: 201 }); } catch (e) { return fail(e); } }
