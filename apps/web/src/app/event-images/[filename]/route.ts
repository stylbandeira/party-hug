import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ filename: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { filename } = await params;
  if (!/^[A-Za-z0-9._-]+$/.test(filename)) {
    return NextResponse.json({ message: "Imagem inválida." }, { status: 400 });
  }
  const apiUrl = process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    return NextResponse.json({ message: "A API não está configurada neste ambiente." }, { status: 503 });
  }

  const apiOrigin = new URL(apiUrl).origin;
  try {
    const upstream = await fetch(`${apiOrigin}/event-images/${encodeURIComponent(filename)}`, { cache: "force-cache" });
    if (!upstream.ok) {
      return NextResponse.json({ message: "Imagem não encontrada." }, { status: upstream.status });
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Cache-Control": upstream.headers.get("cache-control") ?? "public, max-age=31536000, immutable",
        "Content-Type": upstream.headers.get("content-type") ?? "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ message: "Não foi possível carregar a imagem." }, { status: 502 });
  }
}
