import { NextResponse } from "next/server";

const ALLOWED_PREFIXES = [
  "https://cdn.equran.id/",
  "https://equran.id/",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get("url") || "";

  if (!ALLOWED_PREFIXES.some((prefix) => targetUrl.startsWith(prefix))) {
    return NextResponse.json(
      { error: "URL audio tidak diizinkan." },
      { status: 400 }
    );
  }

  try {
    const upstream = await fetch(targetUrl, {
      next: { revalidate: 604800 },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Gagal mengambil audio (${upstream.status})` },
        { status: upstream.status || 502 }
      );
    }

    const arrayBuffer = await upstream.arrayBuffer();
    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("Content-Type") || "audio/mpeg",
        "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengunduh audio dari server." },
      { status: 502 }
    );
  }
}
