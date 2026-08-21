import { AUTH_COOKIE } from "@/routes/auth-routes";
import { authenticatedApiRequest, UpstreamApiError } from "@/services/auth/auth-server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

async function getToken() { return (await cookies()).get(AUTH_COOKIE)?.value; }
function failure(error: unknown) {
  return error instanceof UpstreamApiError
    ? NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status })
    : NextResponse.json({ message: "Não foi possível processar o produto." }, { status: 500 });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const auth = await getToken();
  if (!auth) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  try {
    const { productId } = await params;
    const response = await authenticatedApiRequest<{ data: unknown }>(`/products/${productId}`, auth, { method: "PATCH", body: await request.text() });
    return NextResponse.json(response.data);
  } catch (error) { return failure(error); }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ productId: string }> }) {
  const auth = await getToken();
  if (!auth) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  try {
    const { productId } = await params;
    await authenticatedApiRequest(`/products/${productId}`, auth, "DELETE");
    return new NextResponse(null, { status: 204 });
  } catch (error) { return failure(error); }
}
