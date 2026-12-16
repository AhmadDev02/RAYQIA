"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookOpenIcon,
  ClockIcon,
  CompassIcon,
  HandsPrayIcon,
} from "./Icons";

export function WelcomeClient() {
  const router = useRouter();
  const [isEntering, setIsEntering] = useState(false);

  const handleEnterDashboard = () => {
    setIsEntering(true);
    try {
      document.cookie =
        "rayqia_welcomed=1; path=/; max-age=31536000; SameSite=Lax";
      window.localStorage.setItem("rayqia_welcomed", "1");
    } catch {
      // Abaikan jika penyimpanan dibatasi
    }
    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <section
        aria-label="Halaman sambutan RAYQIA"
        className="animate-fade-up relative w-full overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-10 lg:p-12"
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--bg-hero-start) 0%, var(--bg-hero-end) 100%)",
        }}
      >
        <div className="bg-islamic-motif pointer-events-none absolute inset-0" />

        {/* Kilau bintang emas menggemakan logo RAYQIA */}
        <svg
          viewBox="0 0 120 40"
          className="animate-sparkle pointer-events-none absolute right-8 top-6 hidden h-10 w-28 sm:block"
          aria-hidden="true"
        >
          <path
            d="M22 4L24.5 11.5L32 14L24.5 16.5L22 24L19.5 16.5L12 14L19.5 11.5L22 4Z"
            fill="#F4C453"
            fillOpacity="0.9"
          />
          <path
            d="M42 18L43.5 22L47.5 23.5L43.5 25L42 29L40.5 25L36.5 23.5L40.5 22L42 18Z"
            fill="#F4C453"
            fillOpacity="0.75"
          />
          <path
            d="M96 8L98 14L104 16L98 18L96 24L94 18L88 16L94 14L96 8Z"
            fill="#F4C453"
            fillOpacity="0.9"
          />
        </svg>

        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.9fr] lg:items-center">
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <img
                src="/images/logo.jpg"
                alt="Logo RAYQIA"
                width={80}
                height={80}
                fetchPriority="high"
                className="h-16 w-16 rounded-2xl border-2 border-amber-300/70 object-cover shadow-md sm:h-20 sm:w-20"
              />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  Assalamu&apos;alaikum
                </p>
                <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  Selamat Datang di RAYQIA
                </h1>
              </div>
            </div>

            <p className="max-w-xl text-sm leading-relaxed text-emerald-50 sm:text-base">
              Al-Quran digital berbasis web yang dirancang tenang, nyaman di
              mata, dan mudah digunakan. Nikmati pengalaman membaca seperti
              membuka lembaran mushaf, lengkap dengan terjemahan Indonesia,
              tafsir ayat, dan audio murottal 6 qari.
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={handleEnterDashboard}
                disabled={isEntering}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#F4C453] px-7 py-3 text-base font-bold text-emerald-950 shadow-md transition-transform hover:bg-amber-300 active:scale-[0.98] disabled:opacity-70"
              >
                <BookOpenIcon className="h-5 w-5" />
                <span>
                  {isEntering ? "Membuka Al-Quran..." : "Masuk ke Al-Quran"}
                </span>
              </button>
            </div>
          </div>

          {/* Ringkasan Fitur Tersedia */}
          <div className="grid gap-3 rounded-2xl border border-white/15 bg-emerald-950/55 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                <BookOpenIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  114 Surat & Mode Lembaran Mushaf
                </p>
                <p className="text-xs text-emerald-100">
                  Lengkap dengan tema Terang, Sepia, Gelap, Tafsir Kemenag RI,
                  dan audio murottal.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                <HandsPrayIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  Kitab Doa & Dzikir Harian
                </p>
                <p className="text-xs text-emerald-100">
                  Kumpulan doa harian rapi per kategori lengkap dengan teks Arab,
                  Latin, dan arti.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                <ClockIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  Jadwal Shalat & Imsakiyah
                </p>
                <p className="text-xs text-emerald-100">
                  Jadwal waktu shalat bulanan seluruh kabupaten dan kota di
                  Indonesia.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                <CompassIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  Penunjuk Arah Kiblat
                </p>
                <p className="text-xs text-emerald-100">
                  Hitung sudut menuju Ka&apos;bah dengan GPS, daftar kota, dan
                  kompas sensor.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
