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
import type { AudioMap, AyatItem } from "@/lib/types";
import { usePreferences } from "./PreferencesContext";

export interface AudioTrack {
  suratNomor: number;
  suratNama: string;
  ayatNomor: number | null; // null berarti putar penuh 1 surat
  label: string;
  teksArab?: string;
  audioMap: AudioMap;
}

interface AudioContextValue {
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  isLoading: boolean;
  repeatCurrent: boolean;
  progress: number;
  duration: number;
  errorMessage: string | null;
  playFullSurat: (params: {
    suratNomor: number;
    suratNama: string;
    audioFull: AudioMap;
  }) => void;
  playAyatQueue: (params: {
    suratNomor: number;
    suratNama: string;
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

  // Dua elemen Audio (ping-pong) agar ayat berikutnya sudah ter-buffer penuh
  // sebelum ayat yang sedang berjalan selesai (menghilangkan jeda antar ayat).
  const audioARef = useRef<HTMLAudioElement | null>(null);
  const audioBRef = useRef<HTMLAudioElement | null>(null);
  const activeSlotRef = useRef<"A" | "B">("A");
  const preloadedKeyRef = useRef<string | null>(null);

  const queueRef = useRef<AudioTrack[]>([]);
  const queueIndexRef = useRef<number>(-1);
  const repeatRef = useRef<boolean>(false);
  const qariRef = useRef(qari);
  const pendingSeekRef = useRef<number | null>(null);
  const pendingResumeRef = useRef<boolean>(false);

  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [repeatCurrent, setRepeatCurrent] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const getActiveAudio = useCallback((): HTMLAudioElement | null => {
    return activeSlotRef.current === "A" ? audioARef.current : audioBRef.current;
  }, []);

  const getStandbyAudio = useCallback((): HTMLAudioElement | null => {
    return activeSlotRef.current === "A" ? audioBRef.current : audioARef.current;
  }, []);

  const preloadNextTrack = useCallback(() => {
    const standby = getStandbyAudio();
    if (!standby) return;

    const nextIndex = queueIndexRef.current + 1;
    if (nextIndex < 0 || nextIndex >= queueRef.current.length) {
      preloadedKeyRef.current = null;
      return;
    }

    const nextTrack = queueRef.current[nextIndex];
    const activeQari = qariRef.current;
    const nextSrc = nextTrack.audioMap[activeQari] || nextTrack.audioMap["05"];
    if (!nextSrc) return;

    const key = `${nextIndex}:${activeQari}`;
    if (preloadedKeyRef.current === key && standby.src === nextSrc) {
      return;
    }

    preloadedKeyRef.current = key;
    standby.pause();
    standby.src = nextSrc;
    standby.preload = "auto";
    standby.load();
  }, [getStandbyAudio]);

  useEffect(() => {
    repeatRef.current = repeatCurrent;
  }, [repeatCurrent]);

  useEffect(() => {
    qariRef.current = qari;
  }, [qari]);

  const startTrack = useCallback(
    (track: AudioTrack) => {
      const audio = getActiveAudio();
      const standby = getStandbyAudio();
      if (!audio) return;

      if (standby) {
        standby.pause();
      }

      const activeQari = qariRef.current;
      const src = track.audioMap[activeQari] || track.audioMap["05"];
      if (!src) {
        setErrorMessage("Audio murottal belum tersedia untuk qari ini.");
        return;
      }

      pendingSeekRef.current = null;
      pendingResumeRef.current = false;
      preloadedKeyRef.current = null;
      setErrorMessage(null);
      setIsLoading(true);
      setCurrentTrack(track);
      audio.src = src;
      audio.preload = "auto";
      audio.load();
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
          preloadNextTrack();
        })
        .catch(() => {
          setIsPlaying(false);
          setIsLoading(false);
          setErrorMessage(
            "Audio tidak dapat diputar. Periksa koneksi internet."
          );
        });
    },
    [getActiveAudio, getStandbyAudio, preloadNextTrack]
  );

  // Perbarui sumber audio jika pengguna mengganti Qari saat track sedang aktif,
  // lalu lanjutkan tepat dari posisi detik terakhir yang sedang diputar.
  useEffect(() => {
    const audio = getActiveAudio();
    if (!audio || !currentTrack) return;
    const nextSrc = currentTrack.audioMap[qari] || currentTrack.audioMap["05"];
    if (!nextSrc || audio.src === nextSrc) return;

    const savedTime = audio.currentTime || 0;
    const wasPlaying = !audio.paused;

    pendingSeekRef.current = savedTime;
    pendingResumeRef.current = wasPlaying;
    preloadedKeyRef.current = null;

    setErrorMessage(null);
    setIsLoading(true);
    audio.src = nextSrc;
    audio.preload = "auto";
    audio.load();
    preloadNextTrack();
  }, [qari, currentTrack, getActiveAudio, preloadNextTrack]);

  useEffect(() => {
    const audioA = new Audio();
    const audioB = new Audio();
    audioA.preload = "auto";
    audioB.preload = "auto";
    audioARef.current = audioA;
    audioBRef.current = audioB;

    const attachListeners = (slot: "A" | "B", audio: HTMLAudioElement) => {
      const isActive = () => activeSlotRef.current === slot;

      const handleTimeUpdate = () => {
        if (!isActive()) return;
        setProgress(audio.currentTime || 0);
      };

      const handleLoadedMetadata = () => {
        if (!isActive()) return;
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

      const handleWaiting = () => {
        if (!isActive()) return;
        setIsLoading(true);
      };

      const handleCanPlay = () => {
        if (!isActive()) return;
        setIsLoading(false);
      };

      const handleError = () => {
        if (!isActive()) return;
        pendingSeekRef.current = null;
        pendingResumeRef.current = false;
        setIsPlaying(false);
        setIsLoading(false);
        setErrorMessage("Gagal memuat audio murottal.");
      };

      const handleEnded = () => {
        if (!isActive()) return;

        if (repeatRef.current) {
          audio.currentTime = 0;
          audio.play().catch(() => setIsPlaying(false));
          return;
        }

        const nextIndex = queueIndexRef.current + 1;
        if (nextIndex >= 0 && nextIndex < queueRef.current.length) {
          const nextTrack = queueRef.current[nextIndex];
          const standby =
            slot === "A" ? audioBRef.current : audioARef.current;
          const expectedKey = `${nextIndex}:${qariRef.current}`;

          // Jika track berikutnya sudah di-buffer di slot standby, langsung putar tanpa jeda!
          if (
            standby &&
            preloadedKeyRef.current === expectedKey &&
            standby.readyState >= 2
          ) {
            queueIndexRef.current = nextIndex;
            activeSlotRef.current = slot === "A" ? "B" : "A";
            setCurrentTrack(nextTrack);
            setProgress(0);
            setDuration(standby.duration || 0);
            setIsLoading(false);
            standby
              .play()
              .then(() => {
                setIsPlaying(true);
                preloadNextTrack();
              })
              .catch(() => {
                startTrack(nextTrack);
              });
          } else {
            queueIndexRef.current = nextIndex;
            startTrack(nextTrack);
          }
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
    };

    const cleanupA = attachListeners("A", audioA);
    const cleanupB = attachListeners("B", audioB);

    return () => {
      cleanupA();
      cleanupB();
    };
  }, [preloadNextTrack, startTrack]);

  const playFullSurat = useCallback(
    ({
      suratNomor,
      suratNama,
      audioFull,
    }: {
      suratNomor: number;
      suratNama: string;
      audioFull: AudioMap;
    }) => {
      const track: AudioTrack = {
        suratNomor,
        suratNama,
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
      ayatList,
      startAyatNomor,
    }: {
      suratNomor: number;
      suratNama: string;
      ayatList: AyatItem[];
      startAyatNomor: number;
    }) => {
      const tracks: AudioTrack[] = ayatList.map((ayat) => ({
        suratNomor,
        suratNama,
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
    const audio = getActiveAudio();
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
  }, [currentTrack, getActiveAudio]);

  const playNext = useCallback(() => {
    const nextIndex = queueIndexRef.current + 1;
    if (nextIndex >= 0 && nextIndex < queueRef.current.length) {
      const active = getActiveAudio();
      if (active) active.pause();
      queueIndexRef.current = nextIndex;
      startTrack(queueRef.current[nextIndex]);
    }
  }, [getActiveAudio, startTrack]);

  const playPrev = useCallback(() => {
    const prevIndex = queueIndexRef.current - 1;
    if (prevIndex >= 0 && prevIndex < queueRef.current.length) {
      const active = getActiveAudio();
      if (active) active.pause();
      queueIndexRef.current = prevIndex;
      startTrack(queueRef.current[prevIndex]);
    }
  }, [getActiveAudio, startTrack]);

  const toggleRepeat = useCallback(() => {
    setRepeatCurrent((prev) => !prev);
  }, []);

  const seekTo = useCallback(
    (seconds: number) => {
      const audio = getActiveAudio();
      if (!audio || Number.isNaN(seconds)) return;
      audio.currentTime = seconds;
      setProgress(seconds);
    },
    [getActiveAudio]
  );

  const stopAudio = useCallback(() => {
    [audioARef.current, audioBRef.current].forEach((audio) => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    });
    queueRef.current = [];
    queueIndexRef.current = -1;
    preloadedKeyRef.current = null;
    setCurrentTrack(null);
    setIsPlaying(false);
    setProgress(0);
    setDuration(0);
    setErrorMessage(null);
  }, []);

  return (
    <AudioContext.Provider
      value={{
        currentTrack,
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
