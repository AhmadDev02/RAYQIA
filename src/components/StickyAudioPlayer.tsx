"use client";

import Link from "next/link";
import { useAudioPlayer } from "@/context/AudioContext";
import { usePreferences } from "@/context/PreferencesContext";
import { QARI_OPTIONS } from "@/lib/constants";
import {
  BookOpenIcon,
  CloseIcon,
  PauseIcon,
  PlayIcon,
  RepeatIcon,
  SkipNextIcon,
  SkipPrevIcon,
} from "./Icons";

function formatTime(seconds: number): string {
  if (!seconds || Number.isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function StickyAudioPlayer() {
  const {
    currentTrack,
    activeAyatNomor,
    isPlaying,
    isLoading,
    repeatCurrent,
    progress,
    duration,
    errorMessage,
    togglePlayPause,
    playNext,
    playPrev,
    toggleRepeat,
    seekTo,
    stopAudio,
  } = useAudioPlayer();

  const { qari, setQari } = usePreferences();

  if (!currentTrack) return null;

  const qariName =
    QARI_OPTIONS.find((item) => item.id === qari)?.name ??
    "Misyari Rasyid Al-Afasi";

  const targetHref =
    activeAyatNomor !== null
      ? `/surat/${currentTrack.suratNomor}#ayat-${activeAyatNomor}`
      : `/surat/${currentTrack.suratNomor}`;

  const ayatBadgeText =
    currentTrack.ayatNomor !== null
      ? `Ayat ${currentTrack.ayatNomor}`
      : activeAyatNomor !== null
      ? `~Ayat ${activeAyatNomor}`
      : "Buka";

  const handleJumpToActiveAyat = () => {
    if (activeAyatNomor !== null) {
      window.dispatchEvent(
        new CustomEvent("rayqia:jump-ayat", {
          detail: {
            suratNomor: currentTrack.suratNomor,
            ayatNomor: activeAyatNomor,
          },
        })
      );
    }
  };

  return (
    <aside
      aria-label="Pemutar audio murottal"
      className="fixed inset-x-0 bottom-[56px] z-40 border-t px-3 py-2.5 shadow-lg md:bottom-0 md:px-6"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-strong)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center justify-between gap-2 md:max-w-xs">
          <Link
            href={targetHref}
            onClick={handleJumpToActiveAyat}
            className="group min-w-0 flex-1 rounded-lg py-0.5"
          >
            <p
              className="truncate text-sm font-bold group-hover:underline"
              style={{ color: "var(--text-primary)" }}
            >
              {currentTrack.label}
            </p>
            <p
              className="truncate text-xs"
              style={{ color: "var(--text-secondary)" }}
            >
              {errorMessage ? errorMessage : `Qari: ${qariName}`}
            </p>
          </Link>

          <Link
            href={targetHref}
            onClick={handleJumpToActiveAyat}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold md:hidden"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-accent)",
            }}
          >
            <BookOpenIcon className="h-3.5 w-3.5" />
            <span>{ayatBadgeText}</span>
          </Link>

          <button
            type="button"
            onClick={stopAudio}
            aria-label="Tutup pemutar audio"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg md:hidden"
            style={{ color: "var(--text-secondary)" }}
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-1.5 md:max-w-md">
          <div className="flex items-center justify-center gap-2">
            {currentTrack.ayatNomor !== null && (
              <button
                type="button"
                onClick={playPrev}
                aria-label="Ayat sebelumnya"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition-colors"
                style={{ color: "var(--text-primary)" }}
              >
                <SkipPrevIcon className="h-5 w-5" />
              </button>
            )}

            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? "Jeda murottal" : "Putar murottal"}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-4 text-white transition-colors"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              {isLoading ? (
                <span className="text-xs font-bold">...</span>
              ) : isPlaying ? (
                <PauseIcon className="h-5 w-5" />
              ) : (
                <PlayIcon className="h-5 w-5" />
              )}
            </button>

            {currentTrack.ayatNomor !== null && (
              <button
                type="button"
                onClick={playNext}
                aria-label="Ayat berikutnya"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition-colors"
                style={{ color: "var(--text-primary)" }}
              >
                <SkipNextIcon className="h-5 w-5" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleRepeat}
              aria-label="Ulangi audio saat ini"
              aria-pressed={repeatCurrent}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors"
              style={{
                borderColor: repeatCurrent
                  ? "var(--highlight-border)"
                  : "var(--border-subtle)",
                backgroundColor: repeatCurrent
                  ? "var(--highlight-bg)"
                  : "transparent",
                color: repeatCurrent
                  ? "var(--text-accent)"
                  : "var(--text-secondary)",
              }}
            >
              <RepeatIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span
              className="w-10 text-right tabular-nums"
              style={{ color: "var(--text-secondary)" }}
            >
              {formatTime(progress)}
            </span>
            <label htmlFor="audio-progress" className="sr-only">
              Posisi durasi audio
            </label>
            <input
              id="audio-progress"
              type="range"
              min={0}
              max={duration || 100}
              value={progress}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="h-2 flex-1 accent-emerald-700"
            />
            <span
              className="w-10 tabular-nums"
              style={{ color: "var(--text-secondary)" }}
            >
              {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href={targetHref}
            onClick={handleJumpToActiveAyat}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors hover:border-emerald-700"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-accent)",
            }}
          >
            <BookOpenIcon className="h-4 w-4" />
            <span>
              {currentTrack.ayatNomor !== null
                ? `Lihat Ayat ${currentTrack.ayatNomor}`
                : activeAyatNomor !== null
                ? `Lihat ~Ayat ${activeAyatNomor}`
                : "Buka Surat"}
            </span>
          </Link>

          <label htmlFor="player-qari-select" className="sr-only">
            Pilih Qari Murottal
          </label>
          <select
            id="player-qari-select"
            value={qari}
            onChange={(e) => setQari(e.target.value as typeof qari)}
            className="min-h-[40px] rounded-lg border px-2.5 text-xs font-medium"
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

          <button
            type="button"
            onClick={stopAudio}
            aria-label="Tutup pemutar audio"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors"
            style={{
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
