"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_QARI, STORAGE_KEYS } from "@/lib/constants";
import type { QariId, ReadingTheme } from "@/lib/types";

interface PreferencesContextValue {
  theme: ReadingTheme;
  setTheme: (theme: ReadingTheme) => void;
  qari: QariId;
  setQari: (qari: QariId) => void;
  arabicSize: number;
  setArabicSize: (size: number) => void;
  showLatin: boolean;
  setShowLatin: (show: boolean) => void;
  showTranslation: boolean;
  setShowTranslation: (show: boolean) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ReadingTheme>("light");
  const [qari, setQariState] = useState<QariId>(DEFAULT_QARI);
  const [arabicSize, setArabicSizeState] = useState<number>(30);
  const [showLatin, setShowLatinState] = useState<boolean>(true);
  const [showTranslation, setShowTranslationState] = useState<boolean>(true);

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(
        STORAGE_KEYS.THEME
      ) as ReadingTheme | null;
      if (
        savedTheme === "light" ||
        savedTheme === "sepia" ||
        savedTheme === "dark"
      ) {
        setThemeState(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      } else {
        document.documentElement.setAttribute("data-theme", "light");
      }

      const savedQari = window.localStorage.getItem(
        STORAGE_KEYS.QARI
      ) as QariId | null;
      if (savedQari) setQariState(savedQari);

      const savedSize = Number(
        window.localStorage.getItem(STORAGE_KEYS.ARABIC_SIZE)
      );
      if (!Number.isNaN(savedSize) && savedSize >= 22 && savedSize <= 44) {
        setArabicSizeState(savedSize);
      }

      const savedLatin = window.localStorage.getItem(STORAGE_KEYS.SHOW_LATIN);
      if (savedLatin !== null) setShowLatinState(savedLatin === "true");

      const savedTranslation = window.localStorage.getItem(
        STORAGE_KEYS.SHOW_TRANSLATION
      );
      if (savedTranslation !== null) {
        setShowTranslationState(savedTranslation === "true");
      }
    } catch {
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, []);

  const setTheme = useCallback((next: ReadingTheme) => {
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.THEME, next);
    } catch {
      // Abaikan jika penyimpanan dibatasi
    }
  }, []);

  const setQari = useCallback((next: QariId) => {
    setQariState(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.QARI, next);
    } catch {
      // Abaikan
    }
  }, []);

  const setArabicSize = useCallback((next: number) => {
    const clamped = Math.min(44, Math.max(22, next));
    setArabicSizeState(clamped);
    try {
      window.localStorage.setItem(STORAGE_KEYS.ARABIC_SIZE, String(clamped));
    } catch {
      // Abaikan
    }
  }, []);

  const setShowLatin = useCallback((next: boolean) => {
    setShowLatinState(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.SHOW_LATIN, String(next));
    } catch {
      // Abaikan
    }
  }, []);

  const setShowTranslation = useCallback((next: boolean) => {
    setShowTranslationState(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.SHOW_TRANSLATION, String(next));
    } catch {
      // Abaikan
    }
  }, []);

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        setTheme,
        qari,
        setQari,
        arabicSize,
        setArabicSize,
        showLatin,
        setShowLatin,
        showTranslation,
        setShowTranslation,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return ctx;
}
