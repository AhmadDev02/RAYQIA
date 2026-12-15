import type { Metadata } from "next";
import { CariClient } from "@/components/CariClient";

export const metadata: Metadata = {
  title: "Pencarian Makna Ayat & Doa",
  description:
    "Cari ayat Al-Quran, tafsir, atau doa harian berdasarkan makna kalimat dalam bahasa Indonesia.",
};

export default function CariPage() {
  return <CariClient />;
}
