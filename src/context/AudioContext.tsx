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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<AudioTrack[]>([]);
  const queueIndexRef = useRef<number>(-1);
  const repeatRef = useRef<boolean>(false);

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

  const startTrack = useCallback(
    (track: AudioTrack) => {
      const audio = audioRef.current;
      if (!audio) return;

      const src = track.audioMap[qari] || track.audioMap["05"];
      if (!src) {
        setErrorMessage("Audio murottal belum tersedia untuk qari ini.");
        return;
      }

      setErrorMessage(null);
      setIsLoading(true);
      setCurrentTrack(track);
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
    },
    [qari]
  );

  // Perbarui sumber audio jika pengguna mengganti Qari saat track sedang aktif
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    const nextSrc = currentTrack.audioMap[qari] || currentTrack.audioMap["05"];
    if (!nextSrc || audio.src === nextSrc) return;

    const wasPlaying = !audio.paused;
    audio.src = nextSrc;
    audio.load();
    if (wasPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [qari, currentTrack]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;

    const handleTimeUpdate = () => setProgress(audio.currentTime || 0);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handleError = () => {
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
