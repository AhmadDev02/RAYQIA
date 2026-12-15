import { NextResponse } from "next/server";
import { searchVector } from "@/lib/equran";
import type { VectorSearchResponse } from "@/lib/types";

interface CacheEntry {
  expiresAt: number;
  data: VectorSearchResponse;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const searchCache = new Map<string, CacheEntry>();

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      cari?: string;
      batas?: number;
      tipe?: string[];
    };

    const query = (body.cari ?? "").trim();
    if (query.length < 3) {
      return NextResponse.json(
        { error: "Masukkan minimal 3 karakter untuk mencari makna ayat atau doa." },
        { status: 400 }
      );
    }

    const tipeList = Array.isArray(body.tipe) ? body.tipe : [];
    const cacheKey = JSON.stringify({
      q: query.toLowerCase(),
      b: body.batas ?? 12,
      t: tipeList,
    });

    const cached = searchCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json(cached.data);
    }

    const result = await searchVector({
      cari: query,
      batas: body.batas ?? 12,
      tipe: tipeList,
    });

    searchCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      data: result,
    });

    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Layanan pencarian sedang sibuk. Coba beberapa saat lagi.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
