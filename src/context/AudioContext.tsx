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
  ayatNomor: number | null;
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

interface DecodedEntry {
  buffer: AudioBuffer;
  trimStart: number;
  playDuration: number;
}

interface ScheduledNode {
  index: number;
  source: AudioBufferSourceNode;
  startTime: number;
  endTime: number;
  duration: number;
  offsetInTrack: number;
}

const AudioContextReact = createContext<AudioContextValue | null>(null);

function trimSilenceBounds(buffer: AudioBuffer): {
  trimStart: number;
  playDuration: number;
} {
  const data = buffer.getChannelData(0);
  const sampleRate = buffer.sampleRate;
  const threshold = 0.004;
  const padSamples = Math.floor(sampleRate * 0.025);

  let first = 0;
  for (let i = 0; i < data.length; i++) {
    if (Math.abs(data[i]) > threshold) {
      first = Math.max(0, i - padSamples);
      break;
    }
  }

  let last = data.length - 1;
  for (let i = data.length - 1; i >= first; i--) {
    if (Math.abs(data[i]) > threshold) {
      last = Math.min(data.length - 1, i + padSamples);
      break;
    }
  }

  const trimStart = first / sampleRate;
  const trimEnd = last / sampleRate;
  const playDuration = Math.max(0.1, trimEnd - trimStart);
  return { trimStart, playDuration };
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const { qari } = usePreferences();

  const webAudioCtxRef = useRef<AudioContext | null>(null);
  const bufferCacheRef = useRef<Map<string, DecodedEntry>>(new Map());
  const inflightFetchRef = useRef<Map<string, Promise<DecodedEntry | null>>>(
    new Map()
  );

  const activeNodeRef = useRef<ScheduledNode | null>(null);
  const nextNodeRef = useRef<ScheduledNode | null>(null);
  const sessionTokenRef = useRef<number>(0);

  // Fallback HTMLAudioElement jika Web Audio tidak tersedia
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const usingFallbackRef = useRef<boolean>(false);

  const queueRef = useRef<AudioTrack[]>([]);
  const queueIndexRef = useRef<number>(-1);
  const repeatRef = useRef<boolean>(false);
  const qariRef = useRef(qari);
  const isPlayingRef = useRef<boolean>(false);
  const pausedOffsetRef = useRef<number>(0);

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

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;

    if (!webAudioCtxRef.current) {
      webAudioCtxRef.current = new Ctx();
    }
    if (webAudioCtxRef.current.state === "suspended") {
      webAudioCtxRef.current.resume().catch(() => {});
    }
    return webAudioCtxRef.current;
  }, []);

  const clearScheduledNodes = useCallback(() => {
    sessionTokenRef.current += 1;
    if (activeNodeRef.current) {
      try {
        activeNodeRef.current.source.onended = null;
        activeNodeRef.current.source.stop();
        activeNodeRef.current.source.disconnect();
      } catch {
        // Abaikan jika node sudah berhenti
      }
      activeNodeRef.current = null;
    }
    if (nextNodeRef.current) {
      try {
        nextNodeRef.current.source.onended = null;
        nextNodeRef.current.source.stop();
        nextNodeRef.current.source.disconnect();
      } catch {
        // Abaikan jika node sudah berhenti
      }
      nextNodeRef.current = null;
    }
  }, []);

  const fetchAndDecode = useCallback(
    async (srcUrl: string): Promise<DecodedEntry | null> => {
      const cached = bufferCacheRef.current.get(srcUrl);
      if (cached) return cached;

      const inflight = inflightFetchRef.current.get(srcUrl);
      if (inflight) return inflight;

      const ctx = ensureAudioContext();
      if (!ctx) return null;

      const task = (async () => {
        try {
          const proxyUrl = `/api/audio?url=${encodeURIComponent(srcUrl)}`;
          const res = await fetch(proxyUrl);
          if (!res.ok) return null;
          const arrayBuffer = await res.arrayBuffer();
          const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
          const { trimStart, playDuration } = trimSilenceBounds(audioBuffer);
          const entry: DecodedEntry = {
            buffer: audioBuffer,
            trimStart,
            playDuration,
          };

          // Batasi ukuran cache di memori agar tetap ringan
          if (bufferCacheRef.current.size >= 18) {
            const oldestKey = bufferCacheRef.current.keys().next().value;
            if (oldestKey) bufferCacheRef.current.delete(oldestKey);
          }
          bufferCacheRef.current.set(srcUrl, entry);
          return entry;
        } catch {
          return null;
        } finally {
          inflightFetchRef.current.delete(srcUrl);
        }
      })();

      inflightFetchRef.current.set(srcUrl, task);
      return task;
    },
    [ensureAudioContext]
  );

  const scheduleNextGapless = useCallback(
    async (
      currentIndex: number,
      currentEndTime: number,
      token: number
    ): Promise<void> => {
      if (repeatRef.current) return;
      const nextIndex = currentIndex + 1;
      if (nextIndex < 0 || nextIndex >= queueRef.current.length) return;
      if (nextNodeRef.current?.index === nextIndex) return;

      const nextTrack = queueRef.current[nextIndex];
      const nextSrc =
        nextTrack.audioMap[qariRef.current] || nextTrack.audioMap["05"];
      if (!nextSrc) return;

      // Prefetch track +2 juga agar selalu siap
      const afterNextIndex = nextIndex + 1;
      if (afterNextIndex < queueRef.current.length) {
        const afterTrack = queueRef.current[afterNextIndex];
        const afterSrc =
          afterTrack.audioMap[qariRef.current] || afterTrack.audioMap["05"];
        if (afterSrc) {
          fetchAndDecode(afterSrc).catch(() => {});
        }
      }

      const decoded = await fetchAndDecode(nextSrc);
      if (!decoded) return;
      if (sessionTokenRef.current !== token) return;
      if (!isPlayingRef.current) return;

      const ctx = ensureAudioContext();
      if (!ctx) return;

      // Pastikan waktu jadwal belum terlewat
      const startAt = Math.max(currentEndTime, ctx.currentTime + 0.01);
      const source = ctx.createBufferSource();
      source.buffer = decoded.buffer;
      source.connect(ctx.destination);
      source.start(startAt, decoded.trimStart, decoded.playDuration);

      nextNodeRef.current = {
        index: nextIndex,
        source,
        startTime: startAt,
        endTime: startAt + decoded.playDuration,
        duration: decoded.playDuration,
        offsetInTrack: 0,
      };
    },
    [ensureAudioContext, fetchAndDecode]
  );

  const startWebAudioAt = useCallback(
    async (index: number, offsetSeconds = 0) => {
      const track = queueRef.current[index];
      if (!track) return;

      const ctx = ensureAudioContext();
      const src = track.audioMap[qariRef.current] || track.audioMap["05"];
      if (!src) {
        setErrorMessage("Audio murottal belum tersedia untuk qari ini.");
        return;
      }

      clearScheduledNodes();
      const token = sessionTokenRef.current;

      if (fallbackAudioRef.current) {
        fallbackAudioRef.current.pause();
      }
      usingFallbackRef.current = false;

      setErrorMessage(null);
      setIsLoading(true);
      setCurrentTrack(track);

      if (!ctx) {
        // Fallback ke HTMLAudioElement jika Web Audio API tidak ada
        usingFallbackRef.current = true;
        const audio = fallbackAudioRef.current;
        if (!audio) return;
        audio.src = src;
        audio.load();
        audio
          .play()
          .then(() => {
            if (offsetSeconds > 0) audio.currentTime = offsetSeconds;
            setIsPlaying(true);
            setIsLoading(false);
          })
          .catch(() => {
            setIsPlaying(false);
            setIsLoading(false);
            setErrorMessage("Audio tidak dapat diputar.");
          });
        return;
      }

      const decoded = await fetchAndDecode(src);
      if (sessionTokenRef.current !== token) return;

      if (!decoded) {
        // Fallback ke HTMLAudioElement bila decode gagal
        usingFallbackRef.current = true;
        const audio = fallbackAudioRef.current;
        if (!audio) {
          setIsLoading(false);
          setErrorMessage("Audio tidak dapat diputar.");
          return;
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
            setErrorMessage("Gagal memuat audio murottal.");
          });
        return;
      }

      const clampedOffset = Math.min(
        Math.max(0, offsetSeconds),
        Math.max(0, decoded.playDuration - 0.1)
      );
      const remaining = Math.max(0.05, decoded.playDuration - clampedOffset);
      const startAt = ctx.currentTime + 0.02;

      const source = ctx.createBufferSource();
      source.buffer = decoded.buffer;
      source.connect(ctx.destination);
      source.start(startAt, decoded.trimStart + clampedOffset, remaining);

      activeNodeRef.current = {
        index,
        source,
        startTime: startAt,
        endTime: startAt + remaining,
        duration: decoded.playDuration,
        offsetInTrack: clampedOffset,
      };

      pausedOffsetRef.current = clampedOffset;
      setDuration(decoded.playDuration);
      setProgress(clampedOffset);
      setIsLoading(false);
      setIsPlaying(true);
      isPlayingRef.current = true;

      scheduleNextGapless(index, startAt + remaining, token);
    },
    [clearScheduledNodes, ensureAudioContext, fetchAndDecode, scheduleNextGapless]
  );

  // Ticker halus untuk melacak perpindahan otomatis dari activeNode -> nextNode tanpa jeda
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (usingFallbackRef.current || !isPlayingRef.current) return;
      const ctx = webAudioCtxRef.current;
      const active = activeNodeRef.current;
      if (!ctx || !active) return;

      const now = ctx.currentTime;

      if (now >= active.endTime - 0.015) {
        if (repeatRef.current) {
          startWebAudioAt(active.index, 0);
          return;
        }

        const preScheduled = nextNodeRef.current;
        if (preScheduled && preScheduled.index === active.index + 1) {
          // Perpindahan instan ke node yang sudah mulai berbunyi di hardware audio!
          try {
            active.source.disconnect();
          } catch {
            // Abaikan
          }
          activeNodeRef.current = preScheduled;
          nextNodeRef.current = null;
          queueIndexRef.current = preScheduled.index;

          const nextTrack = queueRef.current[preScheduled.index];
          setCurrentTrack(nextTrack);
          setDuration(preScheduled.duration);
          setProgress(Math.max(0, now - preScheduled.startTime));

          scheduleNextGapless(
            preScheduled.index,
            preScheduled.endTime,
            sessionTokenRef.current
          );
          return;
        }

        // Jika track berikutnya belum selesai di-decode, jalankan secara normal
        const nextIdx = active.index + 1;
        if (nextIdx < queueRef.current.length) {
          queueIndexRef.current = nextIdx;
          startWebAudioAt(nextIdx, 0);
        } else {
          clearScheduledNodes();
          setIsPlaying(false);
          setProgress(0);
          pausedOffsetRef.current = 0;
        }
        return;
      }

      const elapsed = active.offsetInTrack + Math.max(0, now - active.startTime);
      setProgress(Math.min(active.duration, elapsed));
    }, 80);

    return () => window.clearInterval(timer);
  }, [clearScheduledNodes, scheduleNextGapless, startWebAudioAt]);

  // Jika pengguna mengganti Qari saat track aktif, lanjutkan dari detik terakhir
  useEffect(() => {
    if (!currentTrack || queueIndexRef.current < 0) return;
    if (usingFallbackRef.current) return;

    const active = activeNodeRef.current;
    const ctx = webAudioCtxRef.current;
    let resumeOffset = pausedOffsetRef.current;

    if (active && ctx && isPlayingRef.current) {
      resumeOffset =
        active.offsetInTrack + Math.max(0, ctx.currentTime - active.startTime);
    }

    const activeTrack = queueRef.current[queueIndexRef.current];
    if (!activeTrack) return;

    const expectedSrc = activeTrack.audioMap[qari] || activeTrack.audioMap["05"];
    if (!expectedSrc) return;

    // Jika baru saja mulai atau tidak sedang memutar, cukup perbarui offset jika paused
    if (isPlayingRef.current) {
      startWebAudioAt(queueIndexRef.current, resumeOffset);
    } else {
      pausedOffsetRef.current = resumeOffset;
      clearScheduledNodes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qari]);

  // Setup fallback HTMLAudioElement sekali saat mount
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    fallbackAudioRef.current = audio;

    const onTime = () => {
      if (usingFallbackRef.current) setProgress(audio.currentTime || 0);
    };
    const onMeta = () => {
      if (usingFallbackRef.current) setDuration(audio.duration || 0);
    };
    const onEnd = () => {
      if (!usingFallbackRef.current) return;
      if (repeatRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => setIsPlaying(false));
        return;
      }
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);

    return () => {
      clearScheduledNodes();
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
      if (webAudioCtxRef.current) {
        webAudioCtxRef.current.close().catch(() => {});
      }
    };
  }, [clearScheduledNodes]);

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
      startWebAudioAt(0, 0);
    },
    [startWebAudioAt]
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
      startWebAudioAt(startIndex, 0);
    },
    [startWebAudioAt]
  );

  const togglePlayPause = useCallback(() => {
    if (!currentTrack || queueIndexRef.current < 0) return;

    if (usingFallbackRef.current) {
      const audio = fallbackAudioRef.current;
      if (!audio) return;
      if (audio.paused) {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        audio.pause();
        setIsPlaying(false);
      }
      return;
    }

    if (isPlayingRef.current) {
      const active = activeNodeRef.current;
      const ctx = webAudioCtxRef.current;
      if (active && ctx) {
        pausedOffsetRef.current =
          active.offsetInTrack + Math.max(0, ctx.currentTime - active.startTime);
      }
      clearScheduledNodes();
      setIsPlaying(false);
    } else {
      startWebAudioAt(queueIndexRef.current, pausedOffsetRef.current);
    }
  }, [clearScheduledNodes, currentTrack, startWebAudioAt]);

  const playNext = useCallback(() => {
    const nextIndex = queueIndexRef.current + 1;
    if (nextIndex >= 0 && nextIndex < queueRef.current.length) {
      queueIndexRef.current = nextIndex;
      startWebAudioAt(nextIndex, 0);
    }
  }, [startWebAudioAt]);

  const playPrev = useCallback(() => {
    const prevIndex = queueIndexRef.current - 1;
    if (prevIndex >= 0 && prevIndex < queueRef.current.length) {
      queueIndexRef.current = prevIndex;
      startWebAudioAt(prevIndex, 0);
    }
  }, [startWebAudioAt]);

  const toggleRepeat = useCallback(() => {
    setRepeatCurrent((prev) => {
      const next = !prev;
      repeatRef.current = next;
      if (next && nextNodeRef.current) {
        try {
          nextNodeRef.current.source.stop();
          nextNodeRef.current.source.disconnect();
        } catch {
          // Abaikan
        }
        nextNodeRef.current = null;
      } else if (!next && activeNodeRef.current && isPlayingRef.current) {
        scheduleNextGapless(
          activeNodeRef.current.index,
          activeNodeRef.current.endTime,
          sessionTokenRef.current
        );
      }
      return next;
    });
  }, [scheduleNextGapless]);

  const seekTo = useCallback(
    (seconds: number) => {
      if (Number.isNaN(seconds) || queueIndexRef.current < 0) return;

      if (usingFallbackRef.current) {
        const audio = fallbackAudioRef.current;
        if (!audio) return;
        audio.currentTime = seconds;
        setProgress(seconds);
        return;
      }

      pausedOffsetRef.current = seconds;
      setProgress(seconds);
      if (isPlayingRef.current) {
        startWebAudioAt(queueIndexRef.current, seconds);
      }
    },
    [startWebAudioAt]
  );

  const stopAudio = useCallback(() => {
    clearScheduledNodes();
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.pause();
      fallbackAudioRef.current.currentTime = 0;
    }
    queueRef.current = [];
    queueIndexRef.current = -1;
    pausedOffsetRef.current = 0;
    setCurrentTrack(null);
    setIsPlaying(false);
    setProgress(0);
    setDuration(0);
    setErrorMessage(null);
  }, [clearScheduledNodes]);

  return (
    <AudioContextReact.Provider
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
    </AudioContextReact.Provider>
  );
}

export function useAudioPlayer(): AudioContextValue {
  const ctx = useContext(AudioContextReact);
  if (!ctx) {
    throw new Error("useAudioPlayer must be used within AudioProvider");
  }
  return ctx;
}
