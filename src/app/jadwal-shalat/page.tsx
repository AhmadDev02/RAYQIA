import type { Metadata } from "next";
import { ShalatClient } from "@/components/ShalatClient";
import {
  getShalatCities,
  getShalatProvinces,
  getShalatSchedule,
} from "@/lib/equran";
import type { ShalatSchedule } from "@/lib/types";

export const metadata: Metadata = {
  title: "Jadwal Shalat & Imsakiyah",
  description:
    "Jadwal shalat 5 waktu dan imsakiyah bulanan untuk seluruh provinsi dan kabupaten/kota di Indonesia.",
};

function getJakartaMonthYear(): { bulan: number; tahun: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "numeric",
  }).formatToParts(new Date());

  const month = Number(parts.find((p) => p.type === "month")?.value || 1);
  const year = Number(parts.find((p) => p.type === "year")?.value || 2026);
  return { bulan: month, tahun: year };
}

export default async function JadwalShalatPage() {
  const { bulan: initialBulan, tahun: initialTahun } = getJakartaMonthYear();
  let provinces: string[] = [];
  let initialCities: string[] = [];
  let initialSchedule: ShalatSchedule | null = null;
  let initialProvinsi = "DKI Jakarta";
  let initialKabkota = "Kota Jakarta";
  let initialError: string | null = null;

  try {
    provinces = await getShalatProvinces();
    if (provinces.length > 0) {
      if (!provinces.includes(initialProvinsi)) {
        initialProvinsi = provinces[0];
      }
      initialCities = await getShalatCities(initialProvinsi);
      if (initialCities.length > 0) {
        if (!initialCities.includes(initialKabkota)) {
          initialKabkota = initialCities[0];
        }
        initialSchedule = await getShalatSchedule({
          provinsi: initialProvinsi,
          kabkota: initialKabkota,
          bulan: initialBulan,
          tahun: initialTahun,
        });
      }
    }
  } catch (err) {
    initialError =
      err instanceof Error
        ? err.message
        : "Gagal mengambil jadwal shalat dari EQuran.id.";
  }

  return (
    <ShalatClient
      provinces={provinces}
      initialCities={initialCities}
      initialSchedule={initialSchedule}
      initialProvinsi={initialProvinsi}
      initialKabkota={initialKabkota}
      initialBulan={initialBulan}
      initialTahun={initialTahun}
      initialError={initialError}
    />
  );
}
