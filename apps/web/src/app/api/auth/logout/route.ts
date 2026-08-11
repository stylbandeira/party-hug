import { AUTH_COOKIE } from "@/lib/auth/constants";
import { authenticatedApiRequest } from "@/lib/auth/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;

  try {
    if (token) await authenticatedApiRequest<void>("/logout", token, "POST");
  } catch {
    // A sessão local deve ser encerrada mesmo quando a API estiver indisponível.
  } finally {
    cookieStore.delete(AUTH_COOKIE);
  }

  return new Response(null, { status: 204 });
}
