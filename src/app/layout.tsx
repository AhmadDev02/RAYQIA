import type { Metadata } from "next";
import { Amiri, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { StickyAudioPlayer } from "@/components/StickyAudioPlayer";
import { AudioProvider } from "@/context/AudioContext";
import { PreferencesProvider } from "@/context/PreferencesContext";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "RAYQIA | Al-Quran Digital, Tafsir, Doa & Jadwal Shalat",
    template: "%s | RAYQIA",
  },
  description:
    "Aplikasi web Al-Quran digital yang modern, responsif, dan nyaman dibaca. Lengkap dengan terjemahan Indonesia, tafsir ayat, murottal 6 qari, doa harian, dan jadwal shalat.",
  icons: {
    icon: "/images/logo.jpg",
    apple: "/images/logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-theme="light"
      className={`${plusJakarta.variable} ${amiri.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-emerald-800 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Lewati ke konten utama
        </a>
        <PreferencesProvider>
          <AudioProvider>
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
            <StickyAudioPlayer />
          </AudioProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
