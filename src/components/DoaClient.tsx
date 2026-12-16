"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { DoaItem } from "@/lib/types";
import { CheckIcon, CopyIcon, PagesIcon, SearchIcon } from "./Icons";

interface DoaClientProps {
  doaList: DoaItem[];
  fetchError: string | null;
}

const DOA_PER_PAGE = 6;

export function DoaClient({ doaList, fetchError }: DoaClientProps) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string>("semua");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"book" | "list">("book");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev" | null>(
    null
  );
  const [flipTick, setFlipTick] = useState<number>(0);

  const groups = useMemo(() => {
    const set = new Set<string>();
    for (const item of doaList) {
      if (item.grup) set.add(item.grup);
    }
    return ["semua", ...Array.from(set)];
  }, [doaList]);

  const filteredDoa = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doaList.filter((item) => {
      if (selectedGroup !== "semua" && item.grup !== selectedGroup) {
        return false;
      }
      if (!q) return true;
      return (
        item.nama.toLowerCase().includes(q) ||
        item.idn.toLowerCase().includes(q) ||
        item.grup.toLowerCase().includes(q) ||
        item.tag.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [doaList, query, selectedGroup]);

  const totalPages = Math.max(1, Math.ceil(filteredDoa.length / DOA_PER_PAGE));

  // Reset ke halaman 1 jika filter atau kata kunci berubah
  useEffect(() => {
    setCurrentPage(1);
    setFlipDirection(null);
  }, [query, selectedGroup]);

  const visibleDoa = useMemo(() => {
    if (viewMode === "list") return filteredDoa;
    const start = (currentPage - 1) * DOA_PER_PAGE;
    return filteredDoa.slice(start, start + DOA_PER_PAGE);
  }, [viewMode, filteredDoa, currentPage]);

  const goToPage = useCallback(
    (nextPage: number, direction: "next" | "prev") => {
      const clamped = Math.min(totalPages, Math.max(1, nextPage));
      if (clamped === currentPage) return;
      setFlipDirection(direction);
      setFlipTick((t) => t + 1);
      setCurrentPage(clamped);

      const frame = document.getElementById("doa-book-frame");
      if (frame) {
        frame.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [currentPage, totalPages]
  );

  useEffect(() => {
    if (viewMode !== "book") return;
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" && currentPage < totalPages) {
        goToPage(currentPage + 1, "next");
      } else if (e.key === "ArrowLeft" && currentPage > 1) {
        goToPage(currentPage - 1, "prev");
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [viewMode, currentPage, totalPages, goToPage]);

  const handleCopy = async (doa: DoaItem) => {
    const content = `${doa.nama}\n\n${doa.ar}\n\n${doa.tr}\n\n"${doa.idn}"`;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(doa.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Abaikan jika clipboard ditolak
    }
  };

  const flipClass =
    viewMode === "book" && flipDirection === "next"
      ? "animate-page-next"
      : viewMode === "book" && flipDirection === "prev"
      ? "animate-page-prev"
      : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header Doa */}
      <header
        className="animate-fade-up relative overflow-hidden rounded-2xl p-6 text-white sm:p-8"
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--bg-hero-start) 0%, var(--bg-hero-end) 100%)",
        }}
      >
        <div className="bg-islamic-motif pointer-events-none absolute inset-0" />
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Kitab Doa & Dzikir Harian
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              {doaList.length > 0
                ? `${doaList.length} bacaan doa harian lengkap dengan teks Arab, Latin, arti, dan sumber.`
                : "Kumpulan doa sehari-hari lengkap dengan teks Arab, Latin, dan artinya."}
            </p>
          </div>
          <div className="shrink-0">
            <span className="inline-flex items-center rounded-xl border border-amber-300/40 bg-emerald-950/60 px-3.5 py-2 text-xs font-bold text-amber-300">
              {filteredDoa.length} Doa Ditampilkan
            </span>
          </div>
        </div>
      </header>

      {/* Bilah Kontrol Ringkas & Rapi (Tanpa Tumpukan Kategori Panjang) */}
      <section
        aria-label="Filter dan mode tampilan doa"
        className="mt-5 flex flex-col gap-3 rounded-2xl border p-4 lg:flex-row lg:items-center lg:justify-between"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <label htmlFor="cari-doa" className="sr-only">
              Cari doa harian
            </label>
            <SearchIcon
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--text-secondary)" }}
            />
            <input
              id="cari-doa"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari doa (mis. tidur, rezeki)..."
              className="min-h-[44px] w-full rounded-xl border py-2 pl-10 pr-3.5 text-sm"
              style={{
                backgroundColor: "var(--bg-surface-muted)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div className="flex items-center gap-2 sm:min-w-[240px]">
            <label
              htmlFor="doa-kategori-select"
              className="shrink-0 text-xs font-semibold"
              style={{ color: "var(--text-secondary)" }}
            >
              Kategori:
            </label>
            <select
              id="doa-kategori-select"
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border px-3 text-sm font-medium"
              style={{
                backgroundColor: "var(--bg-surface-muted)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              {groups.map((grup) => (
                <option key={grup} value={grup}>
                  {grup === "semua" ? "Semua Kategori" : grup}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Toggle Mode Lembaran Buku vs Daftar */}
        <div
          role="group"
          aria-label="Mode tampilan doa"
          className="flex items-center self-start rounded-xl border p-1 lg:self-auto"
          style={{
            backgroundColor: "var(--bg-surface-muted)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <button
            type="button"
            aria-pressed={viewMode === "book"}
            onClick={() => setViewMode("book")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor:
                viewMode === "book" ? "var(--brand-primary)" : "transparent",
              color: viewMode === "book" ? "#FFFFFF" : "var(--text-primary)",
            }}
          >
            <PagesIcon className="h-3.5 w-3.5" />
            <span>Lembaran Buku</span>
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "list"}
            onClick={() => setViewMode("list")}
            className="inline-flex min-h-[38px] items-center rounded-lg px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor:
                viewMode === "list" ? "var(--brand-primary)" : "transparent",
              color: viewMode === "list" ? "#FFFFFF" : "var(--text-primary)",
            }}
          >
            <span>Semua ({filteredDoa.length})</span>
          </button>
        </div>
      </section>

      {fetchError && (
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
            Daftar doa belum dapat dimuat
          </p>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            {fetchError}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {!fetchError && filteredDoa.length === 0 && (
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
            Doa tidak ditemukan
          </p>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            Coba kata kunci lain atau tampilkan semua kategori doa.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedGroup("semua");
            }}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            Tampilkan Semua Doa
          </button>
        </div>
      )}

      {!fetchError && filteredDoa.length > 0 && (
        <section
          id="doa-book-frame"
          aria-label="Daftar bacaan doa"
          className="mt-6 scroll-mt-20"
        >
          <div
            key={`${viewMode}-${currentPage}-${flipTick}`}
            className={
              viewMode === "book"
                ? `mushaf-book-frame rounded-2xl border p-4 sm:p-6 ${flipClass}`
                : ""
            }
            style={
              viewMode === "book"
                ? {
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                  }
                : undefined
            }
          >
            {viewMode === "book" && (
              <div
                className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b pb-3"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--text-accent)" }}
                >
                  Lembaran Kitab Doa
                </span>
                <span
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--bg-surface-muted)",
                    color: "var(--text-primary)",
                  }}
                >
                  Halaman {currentPage} dari {totalPages}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {visibleDoa.map((doa) => (
                <article
                  key={doa.id}
                  className="flex min-w-0 flex-col justify-between rounded-xl border p-5"
                  style={{
                    backgroundColor:
                      viewMode === "book"
                        ? "var(--bg-surface-muted)"
                        : "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span
                          className="inline-block rounded-md px-2 py-0.5 text-[11px] font-bold"
                          style={{
                            backgroundColor: "var(--bg-surface)",
                            color: "var(--text-accent)",
                          }}
                        >
                          {doa.grup}
                        </span>
                        <h2
                          className="mt-1.5 text-base font-bold sm:text-lg"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {doa.nama}
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopy(doa)}
                        aria-label={`Salin ${doa.nama}`}
                        className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold"
                        style={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-primary)",
                        }}
                      >
                        {copiedId === doa.id ? (
                          <CheckIcon className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <CopyIcon className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    <p
                      className="font-arabic mt-4 text-right text-2xl leading-[2.2]"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {doa.ar}
                    </p>

                    <p
                      className="mt-3 text-sm font-medium leading-relaxed"
                      style={{ color: "var(--text-accent)" }}
                    >
                      {doa.tr}
                    </p>

                    <p
                      className="mt-2 text-sm leading-relaxed"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {doa.idn}
                    </p>
                  </div>

                  {doa.tentang && (
                    <details
                      className="mt-4 border-t pt-3 text-xs"
                      style={{
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <summary className="font-semibold hover:underline">
                        Sumber & Keterangan
                      </summary>
                      <p className="mt-1.5 leading-relaxed whitespace-pre-line">
                        {doa.tentang}
                      </p>
                    </details>
                  )}
                </article>
              ))}
            </div>

            {viewMode === "book" && totalPages > 1 && (
              <div
                className="mt-6 flex items-center justify-between gap-3 border-t pt-4"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => goToPage(currentPage - 1, "prev")}
                  className="inline-flex min-h-[44px] items-center rounded-xl border px-4 py-2 text-sm font-semibold transition-transform active:scale-[0.98] disabled:opacity-40"
                  style={{
                    backgroundColor: "var(--bg-surface-muted)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                >
                  Halaman Sebelumnya
                </button>

                <span
                  className="hidden text-xs font-medium sm:inline"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Halaman {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => goToPage(currentPage + 1, "next")}
                  className="inline-flex min-h-[44px] items-center rounded-xl px-4 py-2 text-sm font-semibold text-white transition-transform active:scale-[0.98] disabled:opacity-40"
                  style={{ backgroundColor: "var(--brand-primary)" }}
                >
                  Halaman Berikutnya
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
