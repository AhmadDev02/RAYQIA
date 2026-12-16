"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAudioPlayer } from "@/context/AudioContext";
import { usePreferences } from "@/context/PreferencesContext";
import { QARI_OPTIONS } from "@/lib/constants";
import { stripHtml } from "@/lib/equran";
import { getBookmarks, saveLastRead, toggleBookmark } from "@/lib/storage";
import type { BookmarkAyat, SuratDetail, TafsirItem } from "@/lib/types";
import {
  BookOpenIcon,
  BookmarkIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  PagesIcon,
  PauseIcon,
  PlayIcon,
} from "./Icons";

interface SurahReaderClientProps {
  surat: SuratDetail;
  tafsirList: TafsirItem[];
}

const AYAT_PER_PAGE = 5;

export function SurahReaderClient({
  surat,
  tafsirList,
}: SurahReaderClientProps) {
  const {
    qari,
    setQari,
    arabicSize,
    setArabicSize,
    showLatin,
    setShowLatin,
    showTranslation,
    setShowTranslation,
  } = usePreferences();

  const {
    currentTrack,
    activeAyatNomor,
    isPlaying,
    playFullSurat,
    playAyatQueue,
    togglePlayPause,
  } = useAudioPlayer();

  const [bookmarks, setBookmarks] = useState<BookmarkAyat[]>([]);
  const [copiedAyat, setCopiedAyat] = useState<number | null>(null);
  const [savedLastReadAyat, setSavedLastReadAyat] = useState<number | null>(
    null
  );
  const [activeTafsirAyat, setActiveTafsirAyat] = useState<number | null>(null);
  const [readingMode, setReadingMode] = useState<"mushaf" | "scroll">("mushaf");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev" | null>(
    null
  );
  const [flipTick, setFlipTick] = useState<number>(0);

  const lastSyncedAyatRef = useRef<number | null>(null);
  const currentPageRef = useRef<number>(1);

  const totalPages = Math.max(
    1,
    Math.ceil(surat.ayat.length / AYAT_PER_PAGE)
  );

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    setBookmarks(getBookmarks());
  }, []);

  const jumpToAyat = useCallback(
    (ayatNum: number) => {
      if (ayatNum < 1 || ayatNum > surat.ayat.length) return;
      let switchedPage = false;
      if (readingMode === "mushaf") {
        const targetPage = Math.ceil(ayatNum / AYAT_PER_PAGE);
        if (targetPage !== currentPageRef.current) {
          switchedPage = true;
          setFlipDirection(
            targetPage > currentPageRef.current ? "next" : "prev"
          );
          setFlipTick((t) => t + 1);
          setCurrentPage(targetPage);
        }
      }

      window.requestAnimationFrame(() => {
        const target = document.getElementById(`ayat-${ayatNum}`);
        if (target) {
          target.scrollIntoView({
            behavior: switchedPage ? "auto" : "smooth",
            block: "center",
          });
        }
      });
    },
    [readingMode, surat.ayat.length]
  );

  // Buka lembaran & gulir otomatis saat URL memiliki hash #ayat-N atau event lompat ayat
  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#ayat-")) {
        const ayatNum = Number(hash.replace("#ayat-", ""));
        if (ayatNum >= 1 && ayatNum <= surat.ayat.length) {
          jumpToAyat(ayatNum);
        }
      }
    };

    const handleCustomJump = (e: Event) => {
      const detail = (e as CustomEvent<{ suratNomor: number; ayatNomor: number }>)
        .detail;
      if (detail && detail.suratNomor === surat.nomor) {
        jumpToAyat(detail.ayatNomor);
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("rayqia:jump-ayat", handleCustomJump);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("rayqia:jump-ayat", handleCustomJump);
    };
  }, [jumpToAyat, surat.ayat.length, surat.nomor]);

  const goToPage = useCallback(
    (nextPage: number, direction: "next" | "prev") => {
      const clamped = Math.min(totalPages, Math.max(1, nextPage));
      if (clamped === currentPage) return;
      setFlipDirection(direction);
      setFlipTick((t) => t + 1);
      setCurrentPage(clamped);

      const frame = document.getElementById("mushaf-reader-frame");
      if (frame) {
        frame.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [currentPage, totalPages]
  );

  // Tutup panel tafsir dengan Escape & navigasi halaman dengan panah kiri/kanan
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeTafsirAyat !== null) {
        setActiveTafsirAyat(null);
        return;
      }

      if (readingMode !== "mushaf" || activeTafsirAyat !== null) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowRight" && currentPage < totalPages) {
        goToPage(currentPage + 1, "next");
      } else if (e.key === "ArrowLeft" && currentPage > 1) {
        goToPage(currentPage - 1, "prev");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeTafsirAyat,
    readingMode,
    currentPage,
    totalPages,
    goToPage,
  ]);

  // Auto-pindah lembaran & scroll ke ayat aktif saat audio berjalan atau kembali ke surat
  useEffect(() => {
    if (
      !currentTrack ||
      currentTrack.suratNomor !== surat.nomor ||
      activeAyatNomor === null
    ) {
      return;
    }

    if (lastSyncedAyatRef.current === activeAyatNomor) {
      return;
    }
    lastSyncedAyatRef.current = activeAyatNomor;
    jumpToAyat(activeAyatNomor);
  }, [currentTrack, activeAyatNomor, surat.nomor, jumpToAyat]);

  const visibleAyat = useMemo(() => {
    if (readingMode === "scroll") return surat.ayat;
    const start = (currentPage - 1) * AYAT_PER_PAGE;
    return surat.ayat.slice(start, start + AYAT_PER_PAGE);
  }, [readingMode, surat.ayat, currentPage]);

  const tafsirMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of tafsirList) {
      map.set(item.ayat, item.teks);
    }
    return map;
  }, [tafsirList]);

  const bookmarkedAyatSet = useMemo(() => {
    return new Set(
      bookmarks
        .filter((b) => b.suratNomor === surat.nomor)
        .map((b) => b.ayatNomor)
    );
  }, [bookmarks, surat.nomor]);

  const isPlayingFullSurat =
    currentTrack?.suratNomor === surat.nomor &&
    currentTrack.ayatNomor === null &&
    isPlaying;

  const handleToggleBookmark = (ayatNomor: number) => {
    const ayat = surat.ayat.find((a) => a.nomorAyat === ayatNomor);
    if (!ayat) return;
    const next = toggleBookmark({
      suratNomor: surat.nomor,
      namaLatin: surat.namaLatin,
      ayatNomor,
      teksArab: ayat.teksArab,
      teksIndonesia: ayat.teksIndonesia,
      savedAt: new Date().toISOString(),
    });
    setBookmarks(next);
  };

  const handleMarkLastRead = (ayatNomor: number) => {
    saveLastRead({
      suratNomor: surat.nomor,
      namaLatin: surat.namaLatin,
      namaArab: surat.nama,
      ayatNomor,
      updatedAt: new Date().toISOString(),
    });
    setSavedLastReadAyat(ayatNomor);
    window.setTimeout(() => setSavedLastReadAyat(null), 2000);
  };

  const handleCopyAyat = async (ayatNomor: number) => {
    const ayat = surat.ayat.find((a) => a.nomorAyat === ayatNomor);
    if (!ayat) return;

    const text = `${ayat.teksArab}\n\n"${ayat.teksIndonesia}"\n(QS. ${surat.namaLatin}: ${ayatNomor})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAyat(ayatNomor);
      window.setTimeout(() => setCopiedAyat(null), 2000);
    } catch {
      // Abaikan jika clipboard ditolak browser
    }
  };

  const handleJumpAyat = (ayatNomor: number) => {
    if (readingMode === "mushaf") {
      const targetPage = Math.ceil(ayatNomor / AYAT_PER_PAGE);
      if (targetPage !== currentPage) {
        setFlipDirection(targetPage > currentPage ? "next" : "prev");
        setFlipTick((t) => t + 1);
        setCurrentPage(targetPage);
      }
    }
    window.setTimeout(() => {
      const target = document.getElementById(`ayat-${ayatNomor}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 80);
  };

  const activeTafsirText =
    activeTafsirAyat !== null ? tafsirMap.get(activeTafsirAyat) ?? "" : "";

  const flipClass =
    readingMode === "mushaf" && flipDirection === "next"
      ? "animate-page-next"
      : readingMode === "mushaf" && flipDirection === "prev"
      ? "animate-page-prev"
      : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb kembali ke daftar surat */}
      <nav
        aria-label="Navigasi surat"
        className="mb-4 flex items-center gap-2 text-sm"
      >
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center font-semibold underline-offset-4 hover:underline"
          style={{ color: "var(--text-accent)" }}
        >
          Daftar Surat
        </Link>
        <span style={{ color: "var(--text-secondary)" }}>/</span>
        <span style={{ color: "var(--text-secondary)" }}>
          QS. {surat.namaLatin}
        </span>
      </nav>

      {/* Header Surat */}
      <section
        className="animate-fade-up relative overflow-hidden rounded-2xl p-6 text-white sm:p-8"
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--bg-hero-start) 0%, var(--bg-hero-end) 100%)",
        }}
      >
        <div className="bg-islamic-motif pointer-events-none absolute inset-0" />
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Surat ke-{surat.nomor} · {surat.tempatTurun} · {surat.jumlahAyat}{" "}
              Ayat
            </p>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              {surat.namaLatin} ({surat.arti})
            </h1>
            <details className="pt-1 text-sm text-emerald-100">
              <summary className="inline-flex min-h-[36px] items-center font-semibold text-amber-200 hover:underline">
                Tentang Surat Ini
              </summary>
              <p className="mt-2 max-w-2xl leading-relaxed text-emerald-50">
                {stripHtml(surat.deskripsi)}
              </p>
            </details>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="font-arabic text-4xl font-bold text-amber-300">
              {surat.nama}
            </p>
            <button
              type="button"
              onClick={() => {
                if (
                  currentTrack?.suratNomor === surat.nomor &&
                  currentTrack.ayatNomor === null
                ) {
                  togglePlayPause();
                } else {
                  playFullSurat({
                    suratNomor: surat.nomor,
                    suratNama: surat.namaLatin,
                    namaArab: surat.nama,
                    jumlahAyat: surat.jumlahAyat,
                    ayatWeights: surat.ayat.map(
                      (a) => a.teksArab.replace(/\s+/g, "").length + 4
                    ),
                    audioFull: surat.audioFull,
                  });
                }
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F4C453] px-5 py-2.5 text-sm font-bold text-emerald-950 transition-transform hover:bg-amber-300 active:scale-[0.98]"
            >
              {isPlayingFullSurat ? (
                <>
                  <PauseIcon className="h-4 w-4" />
                  <span>Jeda Murottal Surat</span>
                </>
              ) : (
                <>
                  <PlayIcon className="h-4 w-4" />
                  <span>Putar Surat Penuh</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Bilah Pengaturan Baca */}
      <section
        aria-label="Pengaturan tampilan baca"
        className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Tampilan: Lembaran Mushaf vs Gulir */}
          <div
            role="group"
            aria-label="Mode tampilan baca"
            className="flex items-center rounded-lg border p-0.5"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <button
              type="button"
              aria-pressed={readingMode === "mushaf"}
              onClick={() => setReadingMode("mushaf")}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor:
                  readingMode === "mushaf"
                    ? "var(--brand-primary)"
                    : "transparent",
                color:
                  readingMode === "mushaf"
                    ? "#FFFFFF"
                    : "var(--text-primary)",
              }}
            >
              <PagesIcon className="h-3.5 w-3.5" />
              <span>Lembaran</span>
            </button>
            <button
              type="button"
              aria-pressed={readingMode === "scroll"}
              onClick={() => setReadingMode("scroll")}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor:
                  readingMode === "scroll"
                    ? "var(--brand-primary)"
                    : "transparent",
                color:
                  readingMode === "scroll"
                    ? "#FFFFFF"
                    : "var(--text-primary)",
              }}
            >
              <span>Gulir</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="jump-ayat"
              className="text-xs font-semibold"
              style={{ color: "var(--text-secondary)" }}
            >
              Ayat:
            </label>
            <select
              id="jump-ayat"
              defaultValue=""
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val > 0) handleJumpAyat(val);
              }}
              className="min-h-[40px] rounded-lg border px-2.5 text-sm font-medium"
              style={{
                backgroundColor: "var(--bg-surface-muted)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              <option value="" disabled>
                Lompat ke...
              </option>
              {surat.ayat.map((a) => (
                <option key={a.nomorAyat} value={a.nomorAyat}>
                  Ayat {a.nomorAyat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="reader-qari"
              className="text-xs font-semibold"
              style={{ color: "var(--text-secondary)" }}
            >
              Qari:
            </label>
            <select
              id="reader-qari"
              value={qari}
              onChange={(e) => setQari(e.target.value as typeof qari)}
              className="min-h-[40px] max-w-[180px] rounded-lg border px-2.5 text-sm font-medium"
              style={{
                backgroundColor: "var(--bg-surface-muted)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              {QARI_OPTIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={showLatin}
            onClick={() => setShowLatin(!showLatin)}
            className="min-h-[40px] rounded-lg border px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: showLatin
                ? "var(--brand-primary)"
                : "var(--bg-surface-muted)",
              borderColor: showLatin
                ? "var(--brand-primary)"
                : "var(--border-subtle)",
              color: showLatin ? "#FFFFFF" : "var(--text-primary)",
            }}
          >
            Latin
          </button>

          <button
            type="button"
            aria-pressed={showTranslation}
            onClick={() => setShowTranslation(!showTranslation)}
            className="min-h-[40px] rounded-lg border px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: showTranslation
                ? "var(--brand-primary)"
                : "var(--bg-surface-muted)",
              borderColor: showTranslation
                ? "var(--brand-primary)"
                : "var(--border-subtle)",
              color: showTranslation ? "#FFFFFF" : "var(--text-primary)",
            }}
          >
            Terjemahan
          </button>

          <div
            className="flex items-center rounded-lg border"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <button
              type="button"
              onClick={() => setArabicSize(arabicSize - 2)}
              aria-label="Perkecil huruf Arab"
              disabled={arabicSize <= 22}
              className="min-h-[40px] min-w-[40px] px-2 text-xs font-bold disabled:opacity-40"
              style={{ color: "var(--text-primary)" }}
            >
              A-
            </button>
            <span
              className="px-1.5 text-xs font-semibold tabular-nums"
              style={{ color: "var(--text-secondary)" }}
            >
              {arabicSize}px
            </span>
            <button
              type="button"
              onClick={() => setArabicSize(arabicSize + 2)}
              aria-label="Perbesar huruf Arab"
              disabled={arabicSize >= 44}
              className="min-h-[40px] min-w-[40px] px-2 text-xs font-bold disabled:opacity-40"
              style={{ color: "var(--text-primary)" }}
            >
              A+
            </button>
          </div>
        </div>
      </section>

      {/* Area Baca + Split Panel Tafsir pada Desktop */}
      <div
        id="mushaf-reader-frame"
        className={`mt-6 grid gap-6 scroll-mt-20 ${
          activeTafsirAyat !== null
            ? "lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start"
            : "mx-auto max-w-4xl"
        }`}
      >
        <div className="min-w-0 space-y-4">
          {/* Bingkai Mushaf dengan Animasi Buka Lembaran */}
          <div
            key={`${readingMode}-${currentPage}-${flipTick}`}
            className={`${
              readingMode === "mushaf"
                ? `mushaf-book-frame rounded-2xl border p-4 sm:p-6 ${flipClass}`
                : "space-y-4"
            }`}
            style={
              readingMode === "mushaf"
                ? {
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                  }
                : undefined
            }
          >
            {readingMode === "mushaf" && (
              <div
                className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--text-accent)" }}
                >
                  Lembaran Mushaf · QS. {surat.namaLatin}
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

            {/* Bismillah tampil di halaman 1 untuk selain Al-Fatihah (1) dan At-Taubah (9) */}
            {surat.nomor !== 1 &&
              surat.nomor !== 9 &&
              (readingMode === "scroll" || currentPage === 1) && (
                <div
                  className="mb-4 rounded-xl border px-4 py-5 text-center"
                  style={{
                    backgroundColor: "var(--bg-surface-muted)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <p
                    className="font-arabic text-2xl leading-loose sm:text-3xl"
                    style={{ color: "var(--text-primary)" }}
                  >
                    بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
                  </p>
                  {showTranslation && (
                    <p
                      className="mt-1 text-xs sm:text-sm"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.
                    </p>
                  )}
                </div>
              )}

            {/* Daftar Ayat */}
            <div className="space-y-4">
              {visibleAyat.map((ayat) => {
                const isActiveAudio =
                  currentTrack?.suratNomor === surat.nomor &&
                  activeAyatNomor === ayat.nomorAyat;
                const isBookmarked = bookmarkedAyatSet.has(ayat.nomorAyat);
                const isTafsirOpen = activeTafsirAyat === ayat.nomorAyat;

                return (
                  <article
                    key={ayat.nomorAyat}
                    id={`ayat-${ayat.nomorAyat}`}
                    className="scroll-mt-24 rounded-xl border p-4 transition-colors sm:p-6"
                    style={{
                      backgroundColor: isActiveAudio
                        ? "var(--highlight-bg)"
                        : "var(--bg-surface)",
                      borderColor: isActiveAudio
                        ? "var(--highlight-border)"
                        : "var(--border-subtle)",
                    }}
                  >
                    {/* Baris atas: Nomor ayat + Aksi cepat */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      <span
                        className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg px-2.5 text-sm font-bold"
                        style={{
                          backgroundColor: isActiveAudio
                            ? "var(--highlight-border)"
                            : "var(--bg-surface-muted)",
                          color: isActiveAudio
                            ? "#FFFFFF"
                            : "var(--text-accent)",
                        }}
                      >
                        {surat.nomor}:{ayat.nomorAyat}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (isActiveAudio) {
                              togglePlayPause();
                            } else {
                              playAyatQueue({
                                suratNomor: surat.nomor,
                                suratNama: surat.namaLatin,
                                namaArab: surat.nama,
                                ayatList: surat.ayat,
                                startAyatNomor: ayat.nomorAyat,
                              });
                            }
                          }}
                          aria-label={
                            isActiveAudio && isPlaying
                              ? `Jeda ayat ${ayat.nomorAyat}`
                              : `Putar ayat ${ayat.nomorAyat}`
                          }
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
                          style={{
                            borderColor: "var(--border-subtle)",
                            color: "var(--text-primary)",
                          }}
                        >
                          {isActiveAudio && isPlaying ? (
                            <PauseIcon className="h-3.5 w-3.5" />
                          ) : (
                            <PlayIcon className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {isActiveAudio && isPlaying ? "Jeda" : "Putar"}
                          </span>
                        </button>

                        {tafsirMap.has(ayat.nomorAyat) && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveTafsirAyat(
                                isTafsirOpen ? null : ayat.nomorAyat
                              )
                            }
                            aria-expanded={isTafsirOpen}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
                            style={{
                              backgroundColor: isTafsirOpen
                                ? "var(--brand-primary)"
                                : "transparent",
                              borderColor: isTafsirOpen
                                ? "var(--brand-primary)"
                                : "var(--border-subtle)",
                              color: isTafsirOpen
                                ? "#FFFFFF"
                                : "var(--text-primary)",
                            }}
                          >
                            <BookOpenIcon className="h-3.5 w-3.5" />
                            <span>Tafsir</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(ayat.nomorAyat)}
                          aria-pressed={isBookmarked}
                          aria-label={
                            isBookmarked
                              ? `Hapus simpan ayat ${ayat.nomorAyat}`
                              : `Simpan ayat ${ayat.nomorAyat}`
                          }
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
                          style={{
                            borderColor: isBookmarked
                              ? "var(--highlight-border)"
                              : "var(--border-subtle)",
                            color: isBookmarked
                              ? "var(--text-accent)"
                              : "var(--text-primary)",
                          }}
                        >
                          <BookmarkIcon
                            filled={isBookmarked}
                            className="h-3.5 w-3.5"
                          />
                          <span className="hidden sm:inline">
                            {isBookmarked ? "Tersimpan" : "Simpan"}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleMarkLastRead(ayat.nomorAyat)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
                          style={{
                            borderColor: "var(--border-subtle)",
                            color: "var(--text-primary)",
                          }}
                        >
                          {savedLastReadAyat === ayat.nomorAyat ? (
                            <>
                              <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Ditandai</span>
                            </>
                          ) : (
                            <span>Tandai Baca</span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyAyat(ayat.nomorAyat)}
                          aria-label={`Salin ayat ${ayat.nomorAyat}`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition-colors"
                          style={{
                            borderColor: "var(--border-subtle)",
                            color: "var(--text-primary)",
                          }}
                        >
                          {copiedAyat === ayat.nomorAyat ? (
                            <CheckIcon className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <CopyIcon className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Teks Arab */}
                    <p
                      className="font-arabic mt-5 text-right leading-[2.25]"
                      style={{
                        fontSize: `${arabicSize}px`,
                        color: "var(--text-primary)",
                      }}
                    >
                      {ayat.teksArab}
                    </p>

                    {/* Transliterasi Latin */}
                    {showLatin && (
                      <p
                        className="mt-4 text-sm font-medium leading-relaxed sm:text-base"
                        style={{ color: "var(--text-accent)" }}
                      >
                        {ayat.teksLatin}
                      </p>
                    )}

                    {/* Terjemahan Bahasa Indonesia */}
                    {showTranslation && (
                      <p
                        className="mt-2.5 text-sm leading-relaxed sm:text-base"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {ayat.teksIndonesia}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>

            {/* Kontrol Buka Lembaran Sebelumnya / Berikutnya */}
            {readingMode === "mushaf" && totalPages > 1 && (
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
                  Gunakan panah kiri/kanan untuk membalik halaman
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

          {/* Navigasi Surat Sebelumnya & Berikutnya */}
          <nav
            aria-label="Navigasi antar surat"
            className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2"
          >
            {surat.suratSebelumnya ? (
              <Link
                href={`/surat/${surat.suratSebelumnya.nomor}`}
                className="flex min-h-[56px] flex-col justify-center rounded-xl border p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-700"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <span
                  className="text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Surat Sebelumnya
                </span>
                <span
                  className="text-base font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {surat.suratSebelumnya.nomor}.{" "}
                  {surat.suratSebelumnya.namaLatin}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {surat.suratSelanjutnya && (
              <Link
                href={`/surat/${surat.suratSelanjutnya.nomor}`}
                className="flex min-h-[56px] flex-col justify-center rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-emerald-700 sm:text-right"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <span
                  className="text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Surat Berikutnya
                </span>
                <span
                  className="text-base font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {surat.suratSelanjutnya.nomor}.{" "}
                  {surat.suratSelanjutnya.namaLatin}
                </span>
              </Link>
            )}
          </nav>
        </div>

        {/* Panel Tafsir Desktop (Sticky Sidebar) */}
        {activeTafsirAyat !== null && (
          <aside
            aria-label="Panel tafsir ayat"
            className="animate-fade-up hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:rounded-2xl lg:border lg:p-5"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div
              className="flex items-center justify-between gap-2 border-b pb-3"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-accent)" }}
                >
                  Tafsir Kemenag RI
                </p>
                <h2
                  className="text-lg font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  QS. {surat.namaLatin} : Ayat {activeTafsirAyat}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTafsirAyat(null)}
                aria-label="Tutup panel tafsir"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div
              className="mt-4 space-y-3 text-sm leading-relaxed whitespace-pre-line"
              style={{ color: "var(--text-primary)" }}
            >
              {activeTafsirText || "Tafsir untuk ayat ini belum tersedia."}
            </div>

            <div
              className="mt-5 flex items-center justify-between gap-2 border-t pt-4"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <button
                type="button"
                disabled={activeTafsirAyat <= 1}
                onClick={() =>
                  setActiveTafsirAyat(Math.max(1, activeTafsirAyat - 1))
                }
                className="min-h-[40px] rounded-lg border px-3 text-xs font-semibold disabled:opacity-40"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                Ayat Sebelumnya
              </button>
              <button
                type="button"
                disabled={activeTafsirAyat >= surat.jumlahAyat}
                onClick={() =>
                  setActiveTafsirAyat(
                    Math.min(surat.jumlahAyat, activeTafsirAyat + 1)
                  )
                }
                className="min-h-[40px] rounded-lg border px-3 text-xs font-semibold disabled:opacity-40"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                Ayat Berikutnya
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Modal/Drawer Tafsir untuk Mobile & Tablet */}
      {activeTafsirAyat !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-tafsir-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4 lg:hidden"
          onClick={() => setActiveTafsirAyat(null)}
        >
          <div
            className="animate-fade-up max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border p-5 shadow-xl sm:rounded-2xl"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between gap-2 border-b pb-3"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-accent)" }}
                >
                  Tafsir Kemenag RI
                </p>
                <h2
                  id="mobile-tafsir-title"
                  className="text-lg font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  QS. {surat.namaLatin} : Ayat {activeTafsirAyat}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTafsirAyat(null)}
                aria-label="Tutup tafsir"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div
              className="mt-4 space-y-3 text-sm leading-relaxed whitespace-pre-line"
              style={{ color: "var(--text-primary)" }}
            >
              {activeTafsirText || "Tafsir untuk ayat ini belum tersedia."}
            </div>

            <div
              className="mt-5 flex items-center justify-between gap-2 border-t pt-4"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <button
                type="button"
                disabled={activeTafsirAyat <= 1}
                onClick={() =>
                  setActiveTafsirAyat(Math.max(1, activeTafsirAyat - 1))
                }
                className="min-h-[44px] rounded-lg border px-4 text-xs font-semibold disabled:opacity-40"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                Ayat Sebelumnya
              </button>
              <button
                type="button"
                disabled={activeTafsirAyat >= surat.jumlahAyat}
                onClick={() =>
                  setActiveTafsirAyat(
                    Math.min(surat.jumlahAyat, activeTafsirAyat + 1)
                  )
                }
                className="min-h-[44px] rounded-lg border px-4 text-xs font-semibold disabled:opacity-40"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                Ayat Berikutnya
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
