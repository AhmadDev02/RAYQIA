import type { QariId } from "./types";

export const QARI_OPTIONS: { id: QariId; name: string }[] = [
  { id: "05", name: "Misyari Rasyid Al-Afasi" },
  { id: "03", name: "Abdurrahman as-Sudais" },
  { id: "06", name: "Yasser Al-Dosari" },
  { id: "01", name: "Abdullah Al-Juhany" },
  { id: "02", name: "Abdul Muhsin Al-Qasim" },
  { id: "04", name: "Ibrahim Al-Dossari" },
];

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
