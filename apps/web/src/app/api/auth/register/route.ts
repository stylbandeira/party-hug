import { registerAtApi, UpstreamApiError } from "@/lib/auth/server";
import type { RegisterRequest } from "@/lib/auth/types";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json() as RegisterRequest;
    const response = await registerAtApi(body);
    return NextResponse.json(response.data, { status: 201 });
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      return NextResponse.json(
        { message: error.message, errors: error.errors },
        { status: error.status },
      );
    }

    return NextResponse.json({ message: "Dados de cadastro inválidos." }, { status: 400 });
  }
}
