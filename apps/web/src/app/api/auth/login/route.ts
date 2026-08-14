import { AUTH_COOKIE } from "@/routes/auth-routes";
import { loginAtApi, UpstreamApiError } from "@/services/auth/auth-server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { email?: unknown; password?: unknown };
    if (typeof body.email !== "string" || typeof body.password !== "string") {
      return NextResponse.json({ message: "Informe e-mail e senha." }, { status: 422 });
    }

    const session = await loginAtApi(body.email, body.password);
    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE, session.data.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      priority: "high",
    });

    return NextResponse.json({
      profile: session.data.profile,
      permissions: session.data.permissions,
      user: session.data.user,
      realUser: session.data.real_user,
      impersonation: session.data.impersonation,
    });
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Dados de login inválidos." }, { status: 400 });
  }
}
