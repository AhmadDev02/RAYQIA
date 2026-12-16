import type { Metadata } from "next";
import { KiblatClient } from "@/components/KiblatClient";

export const metadata: Metadata = {
  title: "Arah Kiblat",
  description:
    "Penunjuk arah kiblat menuju Ka'bah dengan perhitungan koordinat GPS, daftar kota Indonesia, dan kompas sensor perangkat.",
};

export default function KiblatPage() {
  return <KiblatClient />;
}
