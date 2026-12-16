"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { POPULAR_SURAH_NUMBERS } from "@/lib/constants";
import { getBookmarks, getLastRead } from "@/lib/storage";
import type { BookmarkAyat, LastReadState, SuratSummary } from "@/lib/types";
import {
  BookOpenIcon,
  BookmarkIcon,
  ClockIcon,
  CompassIcon,
  HandsPrayIcon,
  PagesIcon,
  SearchIcon,
} from "./Icons";

interface HomeClientProps {
  suratList: SuratSummary[];
  fetchError: string | null;
}

type FilterMode = "semua" | "Mekah" | "Madinah" | "bookmark";

const SURAH_PER_PAGE = 18;

export function HomeClient({ suratList, fetchError }: HomeClientProps) {
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("semua");
  const [lastRead, setLastRead] = useState<LastReadState | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkAyat[]>([]);
  const [listViewMode, setListViewMode] = useState<"all" | "book">("all");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev" | null>(
    null
  );
  const [flipTick, setFlipTick] = useState<number>(0);

  useEffect(() => {
    const syncStorage = () => {
      setLastRead(getLastRead());
      setBookmarks(getBookmarks());
    };
    syncStorage();
    window.addEventListener("rayqia:storage", syncStorage);
    return () => window.removeEventListener("rayqia:storage", syncStorage);
  }, []);

  const bookmarkedSuratSet = useMemo(() => {
    return new Set(bookmarks.map((b) => b.suratNomor));
  }, [bookmarks]);

  const popularSurahs = useMemo(() => {
    return POPULAR_SURAH_NUMBERS.map((num) =>
      suratList.find((s) => s.nomor === num)
    ).filter((s): s is SuratSummary => Boolean(s));
  }, [suratList]);

  const filteredSurat = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return suratList.filter((surat) => {
      if (filterMode === "Mekah" && surat.tempatTurun !== "Mekah") return false;
      if (filterMode === "Madinah" && surat.tempatTurun !== "Madinah")
        return false;
      if (
        filterMode === "bookmark" &&
        !bookmarkedSuratSet.has(surat.nomor)
      ) {
        return false;
      }

      if (!normalizedQuery) return true;
      return (
        surat.namaLatin.toLowerCase().includes(normalizedQuery) ||
        surat.arti.toLowerCase().includes(normalizedQuery) ||
        String(surat.nomor) === normalizedQuery
      );
    });
  }, [suratList, query, filterMode, bookmarkedSuratSet]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSurat.length / SURAH_PER_PAGE)
  );

  useEffect(() => {
    setCurrentPage(1);
    setFlipDirection(null);
  }, [query, filterMode]);

  const visibleSurat = useMemo(() => {
    if (listViewMode === "all") return filteredSurat;
    const start = (currentPage - 1) * SURAH_PER_PAGE;
    return filteredSurat.slice(start, start + SURAH_PER_PAGE);
  }, [listViewMode, filteredSurat, currentPage]);

  const goToPage = useCallback(
    (nextPage: number, direction: "next" | "prev") => {
      const clamped = Math.min(totalPages, Math.max(1, nextPage));
      if (clamped === currentPage) return;
      setFlipDirection(direction);
      setFlipTick((t) => t + 1);
      setCurrentPage(clamped);

      const frame = document.getElementById("daftar-surat-section");
      if (frame) {
        frame.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [currentPage, totalPages]
  );

  const flipClass =
    listViewMode === "book" && flipDirection === "next"
      ? "animate-page-next"
      : listViewMode === "book" && flipDirection === "prev"
      ? "animate-page-prev"
      : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Hero Banner bernuansa Mushaf Zamrud & Emas */}
      <section
        aria-label="Ringkasan bacaan Al-Quran"
        className="animate-fade-up relative overflow-hidden rounded-3xl p-6 text-white sm:p-8 lg:p-10"
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--bg-hero-start) 0%, var(--bg-hero-end) 100%)",
        }}
      >
        <div className="bg-islamic-motif pointer-events-none absolute inset-0" />

        <svg
          viewBox="0 0 120 40"
          className="animate-sparkle pointer-events-none absolute right-8 top-5 hidden h-9 w-28 sm:block"
          aria-hidden="true"
        >
          <path
            d="M22 4L24.5 11.5L32 14L24.5 16.5L22 24L19.5 16.5L12 14L19.5 11.5L22 4Z"
            fill="#F4C453"
            fillOpacity="0.85"
          />
          <path
            d="M42 18L43.5 22L47.5 23.5L43.5 25L42 29L40.5 25L36.5 23.5L40.5 22L42 18Z"
            fill="#F4C453"
            fillOpacity="0.7"
          />
          <path
            d="M96 8L98 14L104 16L98 18L96 24L94 18L88 16L94 14L96 8Z"
            fill="#F4C453"
            fillOpacity="0.85"
          />
        </svg>

        <div className="relative z-10 grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src="/images/logo.jpg"
                alt="Mushaf RAYQIA"
                width={68}
                height={68}
                fetchPriority="high"
                className="h-14 w-14 rounded-2xl border-2 border-amber-300/60 object-cover shadow-md sm:h-16 sm:w-16"
              />
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  Al-Quran Digital Indonesia
                </h1>
                <p className="mt-1 text-sm text-emerald-100 sm:text-base">
                  Baca mushaf dalam mode lembaran buku, dengarkan murottal 6
                  qari, pelajari tafsir, dan cek arah kiblat.
                </p>
              </div>
            </div>

            <Link
              href="/surat/94"
              className="block rounded-2xl border border-white/15 bg-emerald-950/35 p-4 transition-colors hover:bg-emerald-950/55"
            >
              <p className="font-arabic text-right text-xl leading-relaxed text-amber-300 sm:text-2xl">
                فَاِنَّ مَعَ الْعُسْرِ يُسْرًا ۙ اِنَّ مَعَ الْعُسْرِ يُسْرًا
              </p>
              <p className="mt-1.5 text-xs text-emerald-50 sm:text-sm">
                &ldquo;Sesungguhnya beserta kesulitan ada kemudahan.&rdquo; (QS.
                Al-Insyirah: 5-6)
              </p>
            </Link>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/doa"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-white/25 active:scale-[0.98]"
              >
                <HandsPrayIcon className="h-4 w-4" />
                <span>Doa Harian</span>
              </Link>
              <Link
                href="/jadwal-shalat"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-white/25 active:scale-[0.98]"
              >
                <ClockIcon className="h-4 w-4" />
                <span>Jadwal Shalat</span>
              </Link>
              <Link
                href="/kiblat"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-white/25 active:scale-[0.98]"
              >
                <CompassIcon className="h-4 w-4" />
                <span>Arah Kiblat</span>
              </Link>
              <Link
                href="/cari"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-white/25 active:scale-[0.98]"
              >
                <SearchIcon className="h-4 w-4" />
                <span>Cari Makna Ayat</span>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-300/40 bg-emerald-950/65 p-5 shadow-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Terakhir Dibaca
            </p>
            {lastRead ? (
              <div className="mt-2 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xl font-bold text-white">
                      QS. {lastRead.namaLatin}
                    </p>
                    <p className="text-sm text-emerald-100">
                      Ayat {lastRead.ayatNomor}
                    </p>
                  </div>
                  <p className="font-arabic text-2xl text-amber-300">
                    {lastRead.namaArab}
                  </p>
                </div>
                <Link
                  href={`/surat/${lastRead.suratNomor}#ayat-${lastRead.ayatNomor}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F4C453] px-4 py-2.5 text-sm font-bold text-emerald-950 transition-transform hover:bg-amber-300 active:scale-[0.98]"
                >
                  <BookOpenIcon className="h-4 w-4" />
                  <span>Lanjut Baca</span>
                </Link>
              </div>
            ) : (
              <div className="mt-2 space-y-3">
                <p className="text-lg font-bold text-white">
                  Mulai Membaca Mushaf
                </p>
                <p className="text-sm text-emerald-100">
                  Buka surat mana saja dalam mode lembaran mushaf lalu tandai
                  ayat untuk menyimpannya di sini.
                </p>
                <Link
                  href="/surat/1"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F4C453] px-4 py-2.5 text-sm font-bold text-emerald-950 transition-transform hover:bg-amber-300 active:scale-[0.98]"
                >
                  <BookOpenIcon className="h-4 w-4" />
                  <span>Buka Al-Fatihah</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pintasan Surat Pilihan */}
      {popularSurahs.length > 0 && (
        <section
          aria-label="Surat yang sering dibaca"
          className="animate-fade-up mt-7"
        >
          <h2
            className="text-base font-bold sm:text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            Surat Pilihan
          </h2>
          <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2">
            {popularSurahs.map((surat) => (
              <Link
                key={surat.nomor}
                href={`/surat/${surat.nomor}`}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-emerald-700"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white"
                  style={{ backgroundColor: "var(--brand-primary)" }}
                >
                  {surat.nomor}
                </span>
                <span>{surat.namaLatin}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bilah Pencarian, Filter, & Mode Lembaran Daftar Surat */}
      <section
        id="daftar-surat-section"
        aria-label="Daftar seluruh surat"
        className="mt-8 scroll-mt-20"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              className="text-xl font-bold sm:text-2xl"
              style={{ color: "var(--text-primary)" }}
            >
              Daftar Surat
            </h2>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {suratList.length > 0
                ? `${filteredSurat.length} dari ${suratList.length} surat tersedia`
                : "Memuat daftar surat"}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <label htmlFor="cari-surat" className="sr-only">
                Cari nama surat, arti, atau nomor
              </label>
              <SearchIcon
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: "var(--text-secondary)" }}
              />
              <input
                id="cari-surat"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari surat (mis. Yasin, 36)..."
                className="min-h-[44px] w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <div
              role="group"
              aria-label="Mode tampilan daftar surat"
              className="flex items-center self-start rounded-xl border p-1 sm:self-auto"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <button
                type="button"
                aria-pressed={listViewMode === "all"}
                onClick={() => setListViewMode("all")}
                className="min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor:
                    listViewMode === "all"
                      ? "var(--brand-primary)"
                      : "transparent",
                  color:
                    listViewMode === "all" ? "#FFFFFF" : "var(--text-primary)",
                }}
              >
                Semua ({filteredSurat.length})
              </button>
              <button
                type="button"
                aria-pressed={listViewMode === "book"}
                onClick={() => setListViewMode("book")}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor:
                    listViewMode === "book"
                      ? "var(--brand-primary)"
                      : "transparent",
                  color:
                    listViewMode === "book" ? "#FFFFFF" : "var(--text-primary)",
                }}
              >
                <PagesIcon className="h-3.5 w-3.5" />
                <span>Lembaran Buku</span>
              </button>
            </div>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filter daftar surat"
          className="mt-4 flex flex-wrap gap-2"
        >
          {(
            [
              { id: "semua", label: "Semua Surat" },
              { id: "Mekah", label: "Makkiyah" },
              { id: "Madinah", label: "Madaniyah" },
              {
                id: "bookmark",
                label: `Tersimpan (${bookmarkedSuratSet.size})`,
              },
            ] as { id: FilterMode; label: string }[]
          ).map((tab) => {
            const active = filterMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilterMode(tab.id)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors"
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
                {tab.id === "bookmark" && (
                  <BookmarkIcon filled={active} className="h-4 w-4" />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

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
              Data surat belum dapat dimuat
            </p>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {fetchError}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              Muat Ulang Halaman
            </button>
          </div>
        )}

        {!fetchError && filteredSurat.length === 0 && (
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
              {filterMode === "bookmark"
                ? "Belum ada ayat atau surat yang disimpan"
                : "Surat tidak ditemukan"}
            </p>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {filterMode === "bookmark"
                ? "Buka salah satu surat lalu tekan tombol Simpan pada ayat untuk menambahkannya ke daftar ini."
                : "Coba ubah kata kunci pencarian atau pilih filter Semua Surat."}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilterMode("semua");
              }}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              Tampilkan Semua Surat
            </button>
          </div>
        )}

        {!fetchError && filteredSurat.length > 0 && (
          <div
            key={`${listViewMode}-${currentPage}-${flipTick}`}
            className={`mt-5 ${
              listViewMode === "book"
                ? `mushaf-book-frame rounded-2xl border p-4 sm:p-6 ${flipClass}`
                : ""
            }`}
            style={
              listViewMode === "book"
                ? {
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                  }
                : undefined
            }
          >
            {listViewMode === "book" && (
              <div
                className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--text-accent)" }}
                >
                  Indeks Lembaran Mushaf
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

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleSurat.map((surat) => {
                const hasBookmark = bookmarkedSuratSet.has(surat.nomor);
                return (
                  <Link
                    key={surat.nomor}
                    href={`/surat/${surat.nomor}`}
                    className="group flex min-w-0 items-center justify-between gap-3 rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-700 hover:shadow-sm"
                    style={{
                      backgroundColor:
                        listViewMode === "book"
                          ? "var(--bg-surface-muted)"
                          : "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold transition-colors group-hover:border-emerald-700"
                        style={{
                          backgroundColor:
                            listViewMode === "book"
                              ? "var(--bg-surface)"
                              : "var(--bg-surface-muted)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-primary)",
                        }}
                      >
                        {surat.nomor}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p
                            className="truncate text-base font-bold group-hover:underline"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {surat.namaLatin}
                          </p>
                          {hasBookmark && (
                            <BookmarkIcon
                              filled
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: "var(--text-accent)" }}
                            />
                          )}
                        </div>
                        <p
                          className="truncate text-xs sm:text-sm"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {surat.arti} ({surat.jumlahAyat} ayat)
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p
                        className="font-arabic text-xl font-bold leading-relaxed"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {surat.nama}
                      </p>
                      <p
                        className="text-[11px] font-medium"
                        style={{ color: "var(--text-accent)" }}
                      >
                        {surat.tempatTurun}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>

            {listViewMode === "book" && totalPages > 1 && (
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
        )}
      </section>
    </div>
  );
}
