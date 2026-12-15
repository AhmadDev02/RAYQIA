import { STORAGE_KEYS } from "./constants";
import type { BookmarkAyat, LastReadState } from "./types";

export function readLocalJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika penyimpanan browser penuh atau dibatasi
  }
}

export function getLastRead(): LastReadState | null {
  return readLocalJson<LastReadState | null>(STORAGE_KEYS.LAST_READ, null);
}

export function saveLastRead(state: LastReadState): void {
  writeLocalJson(STORAGE_KEYS.LAST_READ, state);
  window.dispatchEvent(new Event("rayqia:storage"));
}

export function getBookmarks(): BookmarkAyat[] {
  return readLocalJson<BookmarkAyat[]>(STORAGE_KEYS.BOOKMARKS, []);
}

export function toggleBookmark(item: BookmarkAyat): BookmarkAyat[] {
  const current = getBookmarks();
  const exists = current.some(
    (b) => b.suratNomor === item.suratNomor && b.ayatNomor === item.ayatNomor
  );

  const next = exists
    ? current.filter(
        (b) =>
          !(b.suratNomor === item.suratNomor && b.ayatNomor === item.ayatNomor)
      )
    : [item, ...current];

  writeLocalJson(STORAGE_KEYS.BOOKMARKS, next);
  window.dispatchEvent(new Event("rayqia:storage"));
  return next;
}
