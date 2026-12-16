import type { Metadata } from "next";
import { WelcomeClient } from "@/components/WelcomeClient";

export const metadata: Metadata = {
  title: "Selamat Datang",
  description:
    "Selamat datang di RAYQIA, aplikasi web Al-Quran digital Indonesia lengkap dengan tafsir, murottal, doa harian, jadwal shalat, dan arah kiblat.",
};

export default function WelcomePage() {
  return <WelcomeClient />;
}
