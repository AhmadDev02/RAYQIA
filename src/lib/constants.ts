import type { QariId } from "./types";

export const QARI_OPTIONS: { id: QariId; name: string }[] = [
  { id: "05", name: "Misyari Rasyid Al-Afasi" },
  { id: "03", name: "Abdurrahman as-Sudais" },
  { id: "06", name: "Yasser Al-Dosari" },
  { id: "01", name: "Abdullah Al-Juhany" },
  { id: "02", name: "Abdul Muhsin Al-Qasim" },
  { id: "04", name: "Ibrahim Al-Dossari" },
];

// Profil tempo bacaan per Qari untuk menyelaraskan posisi ayat pada audio surat penuh:
// - introSec: perkiraan durasi Bismillah di awal rekaman
// - breathWeight: bobot jeda napas antar ayat (lebih besar untuk Qari bertempo lambat/tartil)
// - lookaheadSec: kompensasi render agar sorotan muncul bersamaan dengan suara
export const QARI_TIMING_PROFILES: Record<
  QariId,
  { introSec: number; breathWeight: number; lookaheadSec: number }
> = {
  "01": { introSec: 1.6, breathWeight: 4, lookaheadSec: 0.45 }, // Abdullah Al-Juhany (cukup cepat)
  "02": { introSec: 2.8, breathWeight: 16, lookaheadSec: 0.45 }, // Abdul Muhsin Al-Qasim (tartil lambat)
  "03": { introSec: 1.5, breathWeight: 3, lookaheadSec: 0.5 }, // Abdurrahman as-Sudais (cepat & lugas)
  "04": { introSec: 2.6, breathWeight: 14, lookaheadSec: 0.45 }, // Ibrahim Al-Dossari (tartil sedang-lambat)
  "05": { introSec: 2.0, breathWeight: 7, lookaheadSec: 0.45 }, // Misyari Rasyid Al-Afasi (sedang)
  "06": { introSec: 2.4, breathWeight: 12, lookaheadSec: 0.45 }, // Yasser Al-Dosari (tartil ekspresif)
};

export const DEFAULT_QARI: QariId =
  (process.env.NEXT_PUBLIC_DEFAULT_QARI as QariId) || "05";

export const POPULAR_SURAH_NUMBERS = [1, 36, 18, 67, 55, 56] as const;

export const API_V2_URL =
  process.env.NEXT_PUBLIC_EQURAN_API_V2_URL || "https://equran.id/api/v2";

export const API_DOA_URL =
  process.env.NEXT_PUBLIC_EQURAN_DOA_URL || "https://equran.id/api/doa";

export const API_SHALAT_URL =
  process.env.NEXT_PUBLIC_EQURAN_SHALAT_URL || "https://equran.id/api/v2/shalat";

export const API_VECTOR_URL =
  process.env.NEXT_PUBLIC_EQURAN_VECTOR_URL || "https://equran.id/api/vector";

export const STORAGE_KEYS = {
  THEME: "rayqia_theme",
  QARI: "rayqia_qari",
  ARABIC_SIZE: "rayqia_arabic_size",
  SHOW_LATIN: "rayqia_show_latin",
  SHOW_TRANSLATION: "rayqia_show_translation",
  LAST_READ: "rayqia_last_read",
  BOOKMARKS: "rayqia_bookmarks",
  SHALAT_LOCATION: "rayqia_shalat_location",
} as const;
