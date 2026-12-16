"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/welcome") {
    return null;
  }

  return (
    <footer
      className="mt-16 border-t pb-28 md:pb-10"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {/* Aksen garis tipis Zamrud & Emas di bagian atas footer */}
      <div
        className="h-1 w-full"
        style={{
          backgroundImage:
            "linear-gradient(90deg, transparent 0%, var(--brand-primary) 25%, var(--brand-gold) 50%, var(--brand-primary) 75%, transparent 100%)",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 pb-6 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1.4fr_0.8fr_1fr] md:items-start">
          {/* Kolom 1: Identitas Brand RAYQIA */}
          <div className="space-y-3">
            <div className="flex items-center gap-3.5">
              <img
                src="/images/logo.jpg"
                alt="Logo RAYQIA"
                width={48}
                height={48}
                className="h-12 w-12 rounded-2xl border object-cover"
                style={{ borderColor: "var(--highlight-border)" }}
              />
              <div>
                <p
                  className="text-lg font-bold tracking-tight"
                  style={{ color: "var(--text-primary)" }}
                >
                  RAYQIA
                </p>
                <p
                  className="text-xs font-semibold"
                  style={{ color: "var(--text-accent)" }}
                >
                  Al-Quran Digital Indonesia
                </p>
              </div>
            </div>
            <p
              className="max-w-md text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Dirancang agar nyaman dibaca di layar ponsel maupun desktop,
              lengkap dengan tafsir Kemenag RI, murottal 6 qari, doa harian,
              jadwal shalat, dan penunjuk arah kiblat.
            </p>
          </div>

          {/* Kolom 2: Kebijakan & Informasi Resmi */}
          <div>
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--text-accent)" }}
            >
              Informasi & Kebijakan
            </p>
            <nav
              aria-label="Informasi dan kebijakan"
              className="mt-3 flex flex-col gap-1.5 text-sm font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              <Link
                href="/kebijakan-privasi"
                className="inline-flex min-h-[36px] items-center rounded-lg py-1 transition-colors hover:underline"
                style={{ color: "var(--text-primary)" }}
              >
                Kebijakan Privasi
              </Link>
              <Link
                href="/syarat-ketentuan"
                className="inline-flex min-h-[36px] items-center rounded-lg py-1 transition-colors hover:underline"
                style={{ color: "var(--text-primary)" }}
              >
                Syarat & Ketentuan
              </Link>
              <Link
                href="/sumber-data"
                className="inline-flex min-h-[36px] items-center rounded-lg py-1 transition-colors hover:underline"
                style={{ color: "var(--text-primary)" }}
              >
                Sumber Data & Atribusi
              </Link>
            </nav>
          </div>

          {/* Kolom 3: Kartu Pengembang & Referensi API */}
          <div
            className="rounded-2xl border p-4 sm:p-5"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--text-accent)" }}
            >
              Pengembang & Sumber API
            </p>
            <div className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: "var(--text-secondary)" }}>
                  Dibuat oleh
                </span>
                <a
                  href="https://github.com/AhmadDev02"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors hover:border-emerald-700"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                >
                  Ahdev02
                </a>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: "var(--text-secondary)" }}>
                  Referensi API
                </span>
                <a
                  href="https://equran.id/apidev/v2"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors hover:border-emerald-700"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-accent)",
                  }}
                >
                  EQuran.id API v2
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Baris Bawah Hak Cipta */}
        <div
          className="mt-8 flex flex-col gap-2 border-t pt-5 text-xs sm:flex-row sm:items-center sm:justify-between"
          style={{
            borderColor: "var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
        >
          <p>© {new Date().getFullYear()} RAYQIA oleh Ahdev02.</p>
          <p>Data Al-Quran, Tafsir, Doa & Jadwal Shalat oleh EQuran.id.</p>
        </div>
      </div>
    </footer>
  );
}
