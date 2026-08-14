import { registerEstablishmentAtApi, UpstreamApiError } from "@/services/auth/auth-server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const response = await registerEstablishmentAtApi(await request.json());
    return NextResponse.json(response.data, { status: 201 });
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json({ message: error.message, errors: error.errors }, { status: error.status });
    }
    return NextResponse.json({ message: "Dados de cadastro inválidos." }, { status: 400 });
  }
}
