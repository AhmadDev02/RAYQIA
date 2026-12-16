"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { QARI_TIMING_PROFILES } from "@/lib/constants";
import { saveLastRead } from "@/lib/storage";
import type { AudioMap, AyatItem } from "@/lib/types";
import { usePreferences } from "./PreferencesContext";

export interface AudioTrack {
  suratNomor: number;
  suratNama: string;
  namaArab?: string;
  jumlahAyat?: number;
  ayatWeights?: number[];
  ayatNomor: number | null; // null berarti putar penuh 1 surat
  label: string;
  teksArab?: string;
  audioMap: AudioMap;
}

interface AudioContextValue {
  currentTrack: AudioTrack | null;
  activeAyatNomor: number | null;
  isPlaying: boolean;
  isLoading: boolean;
  repeatCurrent: boolean;
  progress: number;
  duration: number;
  errorMessage: string | null;
  playFullSurat: (params: {
    suratNomor: number;
    suratNama: string;
    namaArab?: string;
    jumlahAyat?: number;
    ayatWeights?: number[];
    audioFull: AudioMap;
  }) => void;
  playAyatQueue: (params: {
    suratNomor: number;
    suratNama: string;
    namaArab?: string;
    ayatList: AyatItem[];
    startAyatNomor: number;
  }) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  toggleRepeat: () => void;
  seekTo: (seconds: number) => void;
  stopAudio: () => void;
}

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const { qari } = usePreferences();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<AudioTrack[]>([]);
  const queueIndexRef = useRef<number>(-1);
  const repeatRef = useRef<boolean>(false);
  const qariRef = useRef(qari);
  const pendingSeekRef = useRef<number | null>(null);
  const pendingResumeRef = useRef<boolean>(false);
  const lastSavedAyatRef = useRef<string | null>(null);

  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [repeatCurrent, setRepeatCurrent] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    repeatRef.current = repeatCurrent;
  }, [repeatCurrent]);

  useEffect(() => {
    qariRef.current = qari;
  }, [qari]);

  const startTrack = useCallback((track: AudioTrack) => {
    const audio = audioRef.current;
    if (!audio) return;

    const activeQari = qariRef.current;
    const src = track.audioMap[activeQari] || track.audioMap["05"];
    if (!src) {
      setErrorMessage("Audio murottal belum tersedia untuk qari ini.");
      return;
    }

    pendingSeekRef.current = null;
    pendingResumeRef.current = false;
    setErrorMessage(null);
    setIsLoading(true);
    setCurrentTrack(track);
    if (track.ayatNomor !== null) {
      saveLastRead({
        suratNomor: track.suratNomor,
        namaLatin: track.suratNama,
        namaArab: track.namaArab || "",
        ayatNomor: track.ayatNomor,
        updatedAt: new Date().toISOString(),
      });
      lastSavedAyatRef.current = `${track.suratNomor}:${track.ayatNomor}`;
    }
    audio.src = src;
    audio.load();
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setIsLoading(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setIsLoading(false);
        setErrorMessage("Audio tidak dapat diputar. Periksa koneksi internet.");
      });
  }, []);

  // Perbarui sumber audio jika pengguna mengganti Qari saat track aktif,
  // lalu lanjutkan dari detik terakhir.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    const nextSrc = currentTrack.audioMap[qari] || currentTrack.audioMap["05"];
    if (!nextSrc || audio.src === nextSrc) return;

    const savedTime = audio.currentTime || 0;
    const wasPlaying = !audio.paused;

    pendingSeekRef.current = savedTime;
    pendingResumeRef.current = wasPlaying;

    setErrorMessage(null);
    setIsLoading(true);
    audio.src = nextSrc;
    audio.load();
  }, [qari, currentTrack]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audioRef.current = audio;

    const handleTimeUpdate = () => setProgress(audio.currentTime || 0);
    const handleLoadedMetadata = () => {
      const dur = audio.duration || 0;
      setDuration(dur);

      if (pendingSeekRef.current !== null) {
        const target =
          dur > 0
            ? Math.min(pendingSeekRef.current, Math.max(0, dur - 0.25))
            : pendingSeekRef.current;
        pendingSeekRef.current = null;
        if (target > 0) {
          audio.currentTime = target;
          setProgress(target);
        }
      }

      if (pendingResumeRef.current) {
        pendingResumeRef.current = false;
        audio
          .play()
          .then(() => {
            setIsPlaying(true);
            setIsLoading(false);
          })
          .catch(() => {
            setIsPlaying(false);
            setIsLoading(false);
          });
      }
    };
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handleError = () => {
      pendingSeekRef.current = null;
      pendingResumeRef.current = false;
      setIsPlaying(false);
      setIsLoading(false);
      setErrorMessage("Gagal memuat audio murottal.");
    };
    const handleEnded = () => {
      if (repeatRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => setIsPlaying(false));
        return;
      }

      const nextIndex = queueIndexRef.current + 1;
      if (nextIndex >= 0 && nextIndex < queueRef.current.length) {
        queueIndexRef.current = nextIndex;
        startTrack(queueRef.current[nextIndex]);
      } else {
        setIsPlaying(false);
        setProgress(0);
      }
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("error", handleError);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [startTrack]);

  const playFullSurat = useCallback(
    ({
      suratNomor,
      suratNama,
      namaArab,
      jumlahAyat,
      ayatWeights,
      audioFull,
    }: {
      suratNomor: number;
      suratNama: string;
      namaArab?: string;
      jumlahAyat?: number;
      ayatWeights?: number[];
      audioFull: AudioMap;
    }) => {
      const track: AudioTrack = {
        suratNomor,
        suratNama,
        namaArab,
        jumlahAyat,
        ayatWeights,
        ayatNomor: null,
        label: `QS. ${suratNama} (Surat Penuh)`,
        audioMap: audioFull,
      };
      queueRef.current = [track];
      queueIndexRef.current = 0;
      startTrack(track);
    },
    [startTrack]
  );

  const playAyatQueue = useCallback(
    ({
      suratNomor,
      suratNama,
      namaArab,
      ayatList,
      startAyatNomor,
    }: {
      suratNomor: number;
      suratNama: string;
      namaArab?: string;
      ayatList: AyatItem[];
      startAyatNomor: number;
    }) => {
      const tracks: AudioTrack[] = ayatList.map((ayat) => ({
        suratNomor,
        suratNama,
        namaArab,
        jumlahAyat: ayatList.length,
        ayatNomor: ayat.nomorAyat,
        label: `QS. ${suratNama} : Ayat ${ayat.nomorAyat}`,
        teksArab: ayat.teksArab,
        audioMap: ayat.audio,
      }));
      const startIndex = Math.max(
        0,
        tracks.findIndex((t) => t.ayatNomor === startAyatNomor)
      );
      queueRef.current = tracks;
      queueIndexRef.current = startIndex;
      startTrack(tracks[startIndex]);
    },
    [startTrack]
  );

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentTrack]);

  const playNext = useCallback(() => {
    const nextIndex = queueIndexRef.current + 1;
    if (nextIndex >= 0 && nextIndex < queueRef.current.length) {
      queueIndexRef.current = nextIndex;
      startTrack(queueRef.current[nextIndex]);
    }
  }, [startTrack]);

  const playPrev = useCallback(() => {
    const prevIndex = queueIndexRef.current - 1;
    if (prevIndex >= 0 && prevIndex < queueRef.current.length) {
      queueIndexRef.current = prevIndex;
      startTrack(queueRef.current[prevIndex]);
    }
  }, [startTrack]);

  const toggleRepeat = useCallback(() => {
    setRepeatCurrent((prev) => !prev);
  }, []);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || Number.isNaN(seconds)) return;
    audio.currentTime = seconds;
    setProgress(seconds);
  }, []);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    queueRef.current = [];
    queueIndexRef.current = -1;
    setCurrentTrack(null);
    setIsPlaying(false);
    setProgress(0);
    setDuration(0);
    setErrorMessage(null);
  }, []);

  // Poll currentTime setiap 100ms saat audio berjalan agar highlight ayat responsif
  // (event timeupdate bawaan browser hanya berjalan tiap ~250-350ms)
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        setProgress(audio.currentTime || 0);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeAyatNomor = (() => {
    if (currentTrack === null) return null;
    if (currentTrack.ayatNomor !== null) return currentTrack.ayatNomor;
    if (!currentTrack.jumlahAyat || duration <= 0) return 1;

    const profile = QARI_TIMING_PROFILES[qari] || QARI_TIMING_PROFILES["05"];
    const hasBismillahIntro =
      currentTrack.suratNomor !== 1 && currentTrack.suratNomor !== 9;
    const introOffset =
      hasBismillahIntro && duration > 10 ? profile.introSec : 0;
    const effectiveProgress = Math.max(
      0,
      progress + profile.lookaheadSec - introOffset
    );
    const effectiveDuration = Math.max(1, duration - introOffset);
    const ratio = Math.min(1, effectiveProgress / effectiveDuration);

    const charCounts = currentTrack.ayatWeights;
    if (charCounts && charCounts.length === currentTrack.jumlahAyat) {
      let totalWeight = 0;
      for (let i = 0; i < charCounts.length; i++) {
        totalWeight += charCounts[i] + profile.breathWeight;
      }
      const targetWeight = ratio * totalWeight;
      let running = 0;
      for (let i = 0; i < charCounts.length; i++) {
        running += charCounts[i] + profile.breathWeight;
        if (targetWeight <= running) {
          return i + 1;
        }
      }
      return currentTrack.jumlahAyat;
    }

    return Math.min(
      currentTrack.jumlahAyat,
      Math.max(1, Math.ceil(ratio * currentTrack.jumlahAyat))
    );
  })();

  // Sinkronkan estimasi ayat saat memutar surat penuh ke riwayat Terakhir Dibaca
  useEffect(() => {
    if (!currentTrack || currentTrack.ayatNomor !== null || activeAyatNomor === null) {
      return;
    }
    const key = `${currentTrack.suratNomor}:${activeAyatNomor}`;
    if (lastSavedAyatRef.current === key) return;
    lastSavedAyatRef.current = key;
    saveLastRead({
      suratNomor: currentTrack.suratNomor,
      namaLatin: currentTrack.suratNama,
      namaArab: currentTrack.namaArab || "",
      ayatNomor: activeAyatNomor,
      updatedAt: new Date().toISOString(),
    });
  }, [currentTrack, activeAyatNomor]);

  return (
    <AudioContext.Provider
      value={{
        currentTrack,
        activeAyatNomor,
        isPlaying,
        isLoading,
        repeatCurrent,
        progress,
        duration,
        errorMessage,
        playFullSurat,
        playAyatQueue,
        togglePlayPause,
        playNext,
        playPrev,
        toggleRepeat,
        seekTo,
        stopAudio,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudioPlayer(): AudioContextValue {
  const ctx = useContext(AudioContext);
  if (!ctx) {
    throw new Error("useAudioPlayer must be used within AudioProvider");
  }
  return ctx;
}
