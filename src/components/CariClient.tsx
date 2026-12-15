"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { VectorSearchItem, VectorSearchResponse } from "@/lib/types";
import { SearchIcon } from "./Icons";

const EXAMPLE_QUERIES = [
  "ayat tentang sabar dan shalat",
  "berbakti kepada kedua orang tua",
  "doa memohon ketenangan hati",
  "keutamaan bersedekah",
];

const TIPE_FILTERS = [
  { id: "semua", label: "Semua" },
  { id: "ayat", label: "Ayat" },
  { id: "surat", label: "Surat" },
  { id: "tafsir", label: "Tafsir" },
  { id: "doa", label: "Doa" },
];

function getItemText(item: VectorSearchItem): {
  title: string;
  arab: string;
  excerpt: string;
  href: string;
  badge: string;
} {
  const d = item.data;
  const tipe = item.tipe;

  if (tipe === "doa") {
    return {
      badge: "Doa",
      title: String(d.nama || "Doa Harian"),
      arab: String(d.ar || ""),
      excerpt: String(d.idn || d.tr || ""),
      href: "/doa",
    };
  }

  if (tipe === "surat") {
    const nomor = Number(d.nomor || 1);
    return {
      badge: "Surat",
      title: `QS. ${String(d.namaLatin || d.nama_latin || nomor)} (${String(
        d.arti || ""
      )})`,
      arab: String(d.nama || ""),
      excerpt: `${String(d.jumlahAyat || d.jumlah_ayat || "")} ayat`,
      href: `/surat/${nomor}`,
    };
  }

  const suratNomor = Number(
    d.suratNomor || d.nomorSurat || d.surat || d.idSurat || 1
  );
  const ayatNomor = Number(d.nomorAyat || d.ayat || 1);
  const suratNama = String(
    d.namaLatin || d.namaSurat || `Surat ${suratNomor}`
  );

  return {
    badge: tipe === "tafsir" ? "Tafsir" : "Ayat",
    title: `QS. ${suratNama} : Ayat ${ayatNomor}`,
    arab: String(d.teksArab || d.ar || ""),
    excerpt: String(
      d.teksIndonesia || d.teks || d.terjemahan || d.idn || ""
    ),
    href: `/surat/${suratNomor}#ayat-${ayatNomor}`,
  };
}

export function CariClient() {
  const [query, setQuery] = useState("");
  const [selectedTipe, setSelectedTipe] = useState("semua");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [results, setResults] = useState<VectorSearchItem[] | null>(null);
  const [lastSearchedQuery, setLastSearchedQuery] = useState("");

  const runSearch = async (text: string, tipe: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      setErrorMsg("Masukkan minimal 3 karakter agar pencarian dapat berjalan.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setLastSearchedQuery(trimmed);

    try {
      const res = await fetch("/api/cari", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cari: trimmed,
          batas: 12,
          ...(tipe !== "semua" ? { tipe: [tipe] } : {}),
        }),
      });
      const json = (await res.json()) as VectorSearchResponse & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error || "Gagal memproses pencarian.");
      }
      setResults(json.hasil ?? []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Terjadi gangguan saat mencari. Coba lagi sebentar."
      );
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(query, selectedTipe);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header>
        <h1
          className="text-2xl font-bold sm:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          Pencarian Makna Ayat & Doa
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Cari ayat Al-Quran, tafsir, atau doa menggunakan kalimat sehari-hari
          dalam bahasa Indonesia.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="vector-query" className="sr-only">
              Kata kunci atau makna yang ingin dicari
            </label>
            <SearchIcon
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--text-secondary)" }}
            />
            <input
              id="vector-query"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: ayat tentang sabar dan syukur..."
              className="min-h-[48px] w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm sm:text-base"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
              }}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl px-6 text-sm font-bold text-white transition-colors disabled:opacity-60"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            {isLoading ? "Mencari..." : "Cari Sekarang"}
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Filter tipe hasil pencarian"
          className="flex flex-wrap gap-2"
        >
          {TIPE_FILTERS.map((f) => {
            const active = selectedTipe === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedTipe(f.id);
                  if (query.trim().length >= 3) {
                    runSearch(query, f.id);
                  }
                }}
                className="min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold sm:text-sm"
                style={{
                  backgroundColor: active
                    ? "var(--brand-primary)"
                    : "var(--bg-surface)",
                  borderColor: active
                    ? "var(--brand-primary)"
                    : "var(--border-subtle)",
                  color: active ? "#FFFFFF" : "var(--text-primary)",
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </form>

      {/* Contoh Topik Pencarian */}
      {results === null && !isLoading && !errorMsg && (
        <section
          aria-label="Contoh topik pencarian"
          className="mt-6 rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <p
            className="text-sm font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Contoh topik yang sering dicari
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLE_QUERIES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => {
                  setQuery(example);
                  runSearch(example, selectedTipe);
                }}
                className="min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors hover:border-emerald-700 sm:text-sm"
                style={{
                  backgroundColor: "var(--bg-surface-muted)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                {example}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Loading */}
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border p-8 text-center"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <p
            className="text-sm font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Sedang mencari ayat dan doa yang paling sesuai...
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && errorMsg && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border p-6 text-center"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          <p
            className="text-base font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Pencarian belum dapat ditampilkan
          </p>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            {errorMsg}
          </p>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !errorMsg && results && results.length === 0 && (
        <div
          className="mt-6 rounded-2xl border p-8 text-center"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <p
            className="text-base font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Belum ditemukan hasil untuk &ldquo;{lastSearchedQuery}&rdquo;
          </p>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            Coba gunakan kata kunci yang lebih umum atau ubah filter ke Semua.
          </p>
        </div>
      )}

      {/* Hasil Pencarian */}
      {!isLoading && !errorMsg && results && results.length > 0 && (
        <section aria-label="Hasil pencarian" className="mt-6 space-y-3.5">
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Menampilkan {results.length} hasil yang relevan untuk &ldquo;
            {lastSearchedQuery}&rdquo;
          </p>

          {results.map((item, index) => {
            const parsed = getItemText(item);
            return (
              <article
                key={`${item.tipe}-${index}`}
                className="rounded-xl border p-5"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-md px-2.5 py-1 text-xs font-bold uppercase"
                      style={{
                        backgroundColor: "var(--bg-surface-muted)",
                        color: "var(--text-accent)",
                      }}
                    >
                      {parsed.badge}
                    </span>
                    <h2
                      className="text-base font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {parsed.title}
                    </h2>
                  </div>

                  <Link
                    href={parsed.href}
                    className="inline-flex min-h-[40px] items-center rounded-lg px-3.5 text-xs font-bold text-white"
                    style={{ backgroundColor: "var(--brand-primary)" }}
                  >
                    Buka Lengkap
                  </Link>
                </div>

                {parsed.arab && (
                  <p
                    className="font-arabic mt-3 text-right text-2xl leading-[2.1]"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {parsed.arab}
                  </p>
                )}

                {parsed.excerpt && (
                  <p
                    className="mt-2.5 line-clamp-4 text-sm leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {parsed.excerpt}
                  </p>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
