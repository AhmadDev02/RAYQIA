"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePreferences } from "@/context/PreferencesContext";
import type { ReadingTheme } from "@/lib/types";
import {
  BookOpenIcon,
  ClockIcon,
  CompassIcon,
  HandsPrayIcon,
  MoonIcon,
  SearchIcon,
  SepiaPageIcon,
  SunIcon,
} from "./Icons";

const NAV_ITEMS = [
  { href: "/", label: "Al-Quran", icon: BookOpenIcon },
  { href: "/doa", label: "Doa", icon: HandsPrayIcon },
  { href: "/jadwal-shalat", label: "Shalat", icon: ClockIcon },
  { href: "/kiblat", label: "Kiblat", icon: CompassIcon },
  { href: "/cari", label: "Cari", icon: SearchIcon },
];

const THEME_OPTIONS: {
  id: ReadingTheme;
  label: string;
  Icon: typeof SunIcon;
}[] = [
  { id: "light", label: "Terang", Icon: SunIcon },
  { id: "sepia", label: "Sepia", Icon: SepiaPageIcon },
  { id: "dark", label: "Gelap", Icon: MoonIcon },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = usePreferences();

  if (pathname === "/welcome") {
    return null;
  }

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/" || pathname.startsWith("/surat");
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b transition-colors"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-3 rounded-lg pr-2"
          >
            <img
              src="/images/logo.jpg"
              alt="Logo RAYQIA"
              width={40}
              height={40}
              fetchPriority="high"
              className="h-10 w-10 rounded-xl object-cover border"
              style={{ borderColor: "var(--border-subtle)" }}
            />
            <div className="flex flex-col leading-tight">
              <span
                className="text-lg font-bold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                RAYQIA
              </span>
              <span
                className="text-xs font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                Al-Quran Digital
              </span>
            </div>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors"
                  style={{
                    backgroundColor: active
                      ? "var(--brand-primary)"
                      : "transparent",
                    color: active ? "#FFFFFF" : "var(--text-secondary)",
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div
            role="group"
            aria-label="Pilih tema baca"
            className="flex items-center gap-1 rounded-xl border p-1"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {THEME_OPTIONS.map(({ id, label, Icon }) => {
              const selected = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTheme(id)}
                  aria-label={`Tema ${label}`}
                  aria-pressed={selected}
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: selected
                      ? "var(--bg-surface)"
                      : "transparent",
                    color: selected
                      ? "var(--text-primary)"
                      : "var(--text-secondary)",
                    boxShadow: selected
                      ? "0 1px 2px rgba(0,0,0,0.08)"
                      : "none",
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Navigasi bawah khusus layar mobile agar nyaman dijangkau satu tangan */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t md:hidden"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors"
                style={{
                  color: active
                    ? "var(--text-accent)"
                    : "var(--text-secondary)",
                }}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-full">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
