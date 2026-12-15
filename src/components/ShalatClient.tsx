"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import { readLocalJson, writeLocalJson } from "@/lib/storage";
import type { ShalatDay, ShalatSchedule } from "@/lib/types";

interface ShalatClientProps {
  provinces: string[];
  initialCities: string[];
  initialSchedule: ShalatSchedule | null;
  initialProvinsi: string;
  initialKabkota: string;
  initialBulan: number;
  initialTahun: number;
  initialError: string | null;
}

interface ClientClock {
  day: number;
  month: number;
  year: number;
  minutes: number;
}

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function getNextPrayerKey(
  today: ShalatDay | undefined,
  currentMinutes: number | null
): string | null {
  if (!today || currentMinutes === null) return null;

  const slots: { key: keyof ShalatDay; time: string }[] = [
    { key: "imsak", time: today.imsak },
    { key: "subuh", time: today.subuh },
    { key: "dzuhur", time: today.dzuhur },
    { key: "ashar", time: today.ashar },
    { key: "maghrib", time: today.maghrib },
    { key: "isya", time: today.isya },
  ];

  for (const slot of slots) {
    const [h, m] = slot.time.split(":").map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      if (h * 60 + m > currentMinutes) {
        return slot.key;
      }
    }
  }
  return null;
}

export function ShalatClient({
  provinces,
  initialCities,
  initialSchedule,
  initialProvinsi,
  initialKabkota,
  initialBulan,
  initialTahun,
  initialError,
}: ShalatClientProps) {
  const [provinsi, setProvinsi] = useState(initialProvinsi);
  const [kabkota, setKabkota] = useState(initialKabkota);
  const [cities, setCities] = useState<string[]>(initialCities);
  const [bulan, setBulan] = useState<number>(initialBulan);
  const [tahun, setTahun] = useState<number>(initialTahun);
  const [clientClock, setClientClock] = useState<ClientClock | null>(null);
  const [schedule, setSchedule] = useState<ShalatSchedule | null>(
    initialSchedule
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);

  const loadSchedule = useCallback(
    async (nextProv: string, nextCity: string, nextBulan: number, nextTahun: number) => {
      if (!nextProv || !nextCity) return;
      setIsLoading(true);
      setErrorMsg(null);

      try {
        const params = new URLSearchParams({
          provinsi: nextProv,
          kabkota: nextCity,
          bulan: String(nextBulan),
          tahun: String(nextTahun),
        });
        const res = await fetch(`/api/shalat?${params.toString()}`);
        const json = (await res.json()) as {
          data?: ShalatSchedule;
          error?: string;
        };
        if (!res.ok || !json.data) {
          throw new Error(json.error || "Gagal memuat jadwal shalat.");
        }
        setSchedule(json.data);
        writeLocalJson(STORAGE_KEYS.SHALAT_LOCATION, {
          provinsi: nextProv,
          kabkota: nextCity,
        });
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal memuat jadwal shalat."
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Muat jam lokal browser & lokasi tersimpan tanpa mismatch hidrasi SSR
  useEffect(() => {
    const localNow = new Date();
    const localClock: ClientClock = {
      day: localNow.getDate(),
      month: localNow.getMonth() + 1,
      year: localNow.getFullYear(),
      minutes: localNow.getHours() * 60 + localNow.getMinutes(),
    };
    setClientClock(localClock);

    const saved = readLocalJson<{ provinsi: string; kabkota: string } | null>(
      STORAGE_KEYS.SHALAT_LOCATION,
      null
    );
    if (
      saved &&
      saved.provinsi &&
      saved.kabkota &&
      (saved.provinsi !== initialProvinsi || saved.kabkota !== initialKabkota)
    ) {
      setProvinsi(saved.provinsi);
      setKabkota(saved.kabkota);
      fetch(
        `/api/shalat?mode=kabkota&provinsi=${encodeURIComponent(saved.provinsi)}`
      )
        .then((r) => r.json())
        .then((json: { data?: string[] }) => {
          if (json.data) setCities(json.data);
        })
        .catch(() => {});
      loadSchedule(saved.provinsi, saved.kabkota, bulan, tahun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleProvinceChange = async (nextProv: string) => {
    setProvinsi(nextProv);
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/shalat?mode=kabkota&provinsi=${encodeURIComponent(nextProv)}`
      );
      const json = (await res.json()) as { data?: string[]; error?: string };
      if (!res.ok || !json.data || json.data.length === 0) {
        throw new Error(json.error || "Daftar kota belum tersedia.");
      }
      setCities(json.data);
      const firstCity = json.data[0];
      setKabkota(firstCity);
      await loadSchedule(nextProv, firstCity, bulan, tahun);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memuat daftar kota."
      );
      setIsLoading(false);
    }
  };

  const handleCityChange = (nextCity: string) => {
    setKabkota(nextCity);
    loadSchedule(provinsi, nextCity, bulan, tahun);
  };

  const handleMonthChange = (nextBulan: number) => {
    setBulan(nextBulan);
    loadSchedule(provinsi, kabkota, nextBulan, tahun);
  };

  const handleYearChange = (nextTahun: number) => {
    setTahun(nextTahun);
    loadSchedule(provinsi, kabkota, bulan, nextTahun);
  };

  const todayDate = clientClock?.day ?? null;
  const isCurrentMonth =
    clientClock !== null &&
    bulan === clientClock.month &&
    tahun === clientClock.year;

  const todayRow = useMemo(() => {
    if (!schedule?.jadwal || !isCurrentMonth || todayDate === null) {
      return undefined;
    }
    return schedule.jadwal.find((d) => d.tanggal === todayDate);
  }, [schedule, isCurrentMonth, todayDate]);

  const nextPrayerKey = useMemo(
    () => getNextPrayerKey(todayRow, clientClock?.minutes ?? null),
    [todayRow, clientClock]
  );

  const todayPrayers: { key: keyof ShalatDay; label: string; value: string }[] =
    todayRow
      ? [
          { key: "imsak", label: "Imsak", value: todayRow.imsak },
          { key: "subuh", label: "Subuh", value: todayRow.subuh },
          { key: "terbit", label: "Terbit", value: todayRow.terbit },
          { key: "dhuha", label: "Dhuha", value: todayRow.dhuha },
          { key: "dzuhur", label: "Dzuhur", value: todayRow.dzuhur },
          { key: "ashar", label: "Ashar", value: todayRow.ashar },
          { key: "maghrib", label: "Maghrib", value: todayRow.maghrib },
          { key: "isya", label: "Isya", value: todayRow.isya },
        ]
      : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header>
        <h1
          className="text-2xl font-bold sm:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          Jadwal Shalat & Imsakiyah
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Jadwal waktu shalat dan imsak bulanan wilayah Indonesia berdasarkan
          data Bimas Islam Kementerian Agama RI.
        </p>
      </header>

      {/* Kontrol Pilih Wilayah & Periode */}
      <section
        aria-label="Pilih wilayah dan bulan jadwal shalat"
        className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-2 lg:grid-cols-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div>
          <label
            htmlFor="shalat-provinsi"
            className="block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Provinsi
          </label>
          <select
            id="shalat-provinsi"
            value={provinsi}
            onChange={(e) => handleProvinceChange(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border px-3 text-sm font-medium"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            {provinces.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="shalat-kabkota"
            className="block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Kabupaten / Kota
          </label>
          <select
            id="shalat-kabkota"
            value={kabkota}
            onChange={(e) => handleCityChange(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border px-3 text-sm font-medium"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="shalat-bulan"
            className="block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Bulan
          </label>
          <select
            id="shalat-bulan"
            value={bulan}
            onChange={(e) => handleMonthChange(Number(e.target.value))}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border px-3 text-sm font-medium"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            {MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="shalat-tahun"
            className="block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Tahun
          </label>
          <select
            id="shalat-tahun"
            value={tahun}
            onChange={(e) => handleYearChange(Number(e.target.value))}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border px-3 text-sm font-medium"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            {[initialTahun - 1, initialTahun, initialTahun + 1].map(
              (yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              )
            )}
          </select>
        </div>
      </section>

      {/* Loading State */}
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border p-8 text-center"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <p
            className="text-sm font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Memuat jadwal shalat untuk {kabkota}...
          </p>
        </div>
      )}

      {/* Error State */}
      {!isLoading && errorMsg && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border p-6 text-center"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          <p
            className="text-base font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Jadwal shalat belum dapat dimuat
          </p>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            {errorMsg}
          </p>
          <button
            type="button"
            onClick={() => loadSchedule(provinsi, kabkota, bulan, tahun)}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Sorotan Jadwal Hari Ini */}
      {!isLoading && !errorMsg && todayRow && (
        <section
          aria-label="Jadwal shalat hari ini"
          className="mt-6 rounded-2xl p-5 text-white sm:p-6"
          style={{
            backgroundImage:
              "linear-gradient(135deg, var(--bg-hero-start) 0%, var(--bg-hero-end) 100%)",
          }}
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Hari Ini ({todayRow.hari}, {todayRow.tanggal_lengkap})
              </p>
              <h2 className="text-xl font-bold text-white">
                {kabkota}, {provinsi}
              </h2>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
            {todayPrayers.map((slot) => {
              const isNext = nextPrayerKey === slot.key;
              return (
                <div
                  key={slot.key}
                  className="rounded-xl border p-3 text-center"
                  style={{
                    backgroundColor: isNext
                      ? "#F4C453"
                      : "rgba(4, 47, 36, 0.55)",
                    borderColor: isNext
                      ? "#F4C453"
                      : "rgba(255, 255, 255, 0.16)",
                    color: isNext ? "#064E3B" : "#FFFFFF",
                  }}
                >
                  <p className="text-xs font-semibold">
                    {slot.label}
                    {isNext ? " (Berikutnya)" : ""}
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums">
                    {slot.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tabel Bulanan */}
      {!isLoading && !errorMsg && schedule && schedule.jadwal.length > 0 && (
        <section aria-label="Tabel jadwal shalat bulanan" className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2
              className="text-lg font-bold sm:text-xl"
              style={{ color: "var(--text-primary)" }}
            >
              Jadwal Bulan {schedule.bulan_nama} {schedule.tahun}
            </h2>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Geser tabel ke samping pada layar kecil untuk melihat semua kolom.
            </p>
          </div>

          <div
            className="overflow-x-auto rounded-2xl border"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr
                  className="border-b text-xs font-bold uppercase"
                  style={{
                    backgroundColor: "var(--bg-surface-muted)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <th className="px-3.5 py-3">Tanggal</th>
                  <th className="px-3.5 py-3">Imsak</th>
                  <th className="px-3.5 py-3">Subuh</th>
                  <th className="px-3.5 py-3">Terbit</th>
                  <th className="px-3.5 py-3">Dhuha</th>
                  <th className="px-3.5 py-3">Dzuhur</th>
                  <th className="px-3.5 py-3">Ashar</th>
                  <th className="px-3.5 py-3">Maghrib</th>
                  <th className="px-3.5 py-3">Isya</th>
                </tr>
              </thead>
              <tbody>
                {schedule.jadwal.map((day) => {
                  const isToday = isCurrentMonth && day.tanggal === todayDate;
                  return (
                    <tr
                      key={day.tanggal}
                      className="border-b last:border-b-0"
                      style={{
                        borderColor: "var(--border-subtle)",
                        backgroundColor: isToday
                          ? "var(--highlight-bg)"
                          : "transparent",
                      }}
                    >
                      <td
                        className="px-3.5 py-3 font-semibold whitespace-nowrap"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {day.tanggal} {day.hari}
                        {isToday ? " (Hari Ini)" : ""}
                      </td>
                      <td className="px-3.5 py-3 tabular-nums">{day.imsak}</td>
                      <td className="px-3.5 py-3 tabular-nums">{day.subuh}</td>
                      <td className="px-3.5 py-3 tabular-nums">{day.terbit}</td>
                      <td className="px-3.5 py-3 tabular-nums">{day.dhuha}</td>
                      <td className="px-3.5 py-3 tabular-nums">{day.dzuhur}</td>
                      <td className="px-3.5 py-3 tabular-nums">{day.ashar}</td>
                      <td className="px-3.5 py-3 tabular-nums">{day.maghrib}</td>
                      <td className="px-3.5 py-3 tabular-nums">{day.isya}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
