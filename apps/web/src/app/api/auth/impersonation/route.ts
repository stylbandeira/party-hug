import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function failure(error: unknown) {
  return error instanceof UpstreamApiError
    ? NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status })
    : NextResponse.json({ message: "Não foi possível alterar o contexto do estabelecimento." }, { status: 500 });
}

export async function POST(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Sessão não autenticada." }, { status: 401 });

  try {
    const response = await authenticatedApiRequest("/impersonation", token, {
      method: "POST",
      body: await request.text(),
    });
    return NextResponse.json(response);
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Sessão não autenticada." }, { status: 401 });

  try {
    await authenticatedApiRequest("/impersonation", token, "DELETE");
    return new Response(null, { status: 204 });
  } catch (error) {
    return failure(error);
  }
}
