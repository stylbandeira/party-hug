import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import type { SellerInvitation, SellerTeam } from "@/types/seller-team";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
const fail = (error: unknown) => error instanceof UpstreamApiError ? NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status }) : NextResponse.json({ message: "Não foi possível gerenciar colaboradores." }, { status: 500 });
export async function GET(request: Request) { const token = (await cookies()).get(AUTH_COOKIE)?.value; if (!token) return NextResponse.json({}, { status: 401 }); try { const search = new URL(request.url).searchParams.get("search"); const response = await authenticatedApiRequest<{ data: SellerTeam }>(`/team${search ? `?search=${encodeURIComponent(search)}` : ""}`, token); return NextResponse.json(response.data); } catch (error) { return fail(error); } }
export async function POST(request: Request) { const token = (await cookies()).get(AUTH_COOKIE)?.value; if (!token) return NextResponse.json({}, { status: 401 }); try { const response = await authenticatedApiRequest<{ data: SellerInvitation }>("/team/invitations", token, { method: "POST", body: await request.text() }); return NextResponse.json(response.data, { status: 201 }); } catch (error) { return fail(error); } }
