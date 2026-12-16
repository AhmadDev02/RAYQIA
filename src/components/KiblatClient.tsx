"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CompassIcon } from "./Icons";

const KAABAH_LAT = 21.422487;
const KAABAH_LNG = 39.826206;

interface CityCoord {
  name: string;
  lat: number;
  lng: number;
}

const INDONESIAN_CITIES: CityCoord[] = [
  { name: "Jakarta", lat: -6.2088, lng: 106.8456 },
  { name: "Bandung", lat: -6.9175, lng: 107.6191 },
  { name: "Surabaya", lat: -7.2575, lng: 112.7521 },
  { name: "Yogyakarta", lat: -7.7956, lng: 110.3695 },
  { name: "Semarang", lat: -6.9667, lng: 110.4167 },
  { name: "Medan", lat: 3.5952, lng: 98.6722 },
  { name: "Palembang", lat: -2.9761, lng: 104.7754 },
  { name: "Banda Aceh", lat: 5.5483, lng: 95.3238 },
  { name: "Makassar", lat: -5.1477, lng: 119.4327 },
  { name: "Denpasar", lat: -8.6705, lng: 115.2126 },
  { name: "Balikpapan", lat: -1.2379, lng: 116.8529 },
  { name: "Pontianak", lat: -0.0263, lng: 109.3425 },
  { name: "Mataram", lat: -8.5833, lng: 116.1167 },
  { name: "Manado", lat: 1.4748, lng: 124.8421 },
  { name: "Jayapura", lat: -2.5916, lng: 140.669 },
];

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = toRadians(lat);
  const phi2 = toRadians(KAABAH_LAT);
  const deltaLambda = toRadians(KAABAH_LNG - lng);

  const y = Math.sin(deltaLambda);
  const x =
    Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(deltaLambda);

  const bearing = (toDegrees(Math.atan2(y, x)) + 360) % 360;
  return bearing;
}

function calculateDistanceKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = toRadians(KAABAH_LAT - lat);
  const dLng = toRadians(KAABAH_LNG - lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat)) *
      Math.cos(toRadians(KAABAH_LAT)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function getCardinalDirection(deg: number): string {
  const dirs = [
    "Utara",
    "Timur Laut",
    "Timur",
    "Tenggara",
    "Selatan",
    "Barat Daya",
    "Barat",
    "Barat Laut",
  ];
  const idx = Math.round(deg / 45) % 8;
  return dirs[idx];
}

export function KiblatClient() {
  const [selectedCity, setSelectedCity] = useState<string>("Jakarta");
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: INDONESIAN_CITIES[0].lat,
    lng: INDONESIAN_CITIES[0].lng,
  });
  const [locationLabel, setLocationLabel] = useState<string>("Jakarta, Indonesia");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [compassActive, setCompassActive] = useState(false);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(coords.lat, coords.lng),
    [coords.lat, coords.lng]
  );

  const distanceKm = useMemo(
    () => calculateDistanceKm(coords.lat, coords.lng),
    [coords.lat, coords.lng]
  );

  const cardinalLabel = useMemo(
    () => getCardinalDirection(qiblaBearing),
    [qiblaBearing]
  );

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
    const found = INDONESIAN_CITIES.find((c) => c.name === cityName);
    if (found) {
      setCoords({ lat: found.lat, lng: found.lng });
      setLocationLabel(`${found.name}, Indonesia`);
      setStatusMessage(null);
    }
  };

  const handleUseGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatusMessage("Browser Anda tidak mendukung fitur lokasi GPS.");
      return;
    }

    setGpsLoading(true);
    setStatusMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setSelectedCity("");
        setLocationLabel(
          `Lokasi GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`
        );
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setStatusMessage(
          "Izin lokasi ditolak atau GPS tidak tersedia. Pilih kota dari daftar di atas."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    const ext = event as DeviceOrientationEvent & {
      webkitCompassHeading?: number;
    };
    let heading: number | null = null;

    if (typeof ext.webkitCompassHeading === "number") {
      heading = ext.webkitCompassHeading;
    } else if (event.alpha !== null) {
      heading = (360 - event.alpha) % 360;
    }

    if (heading !== null && !Number.isNaN(heading)) {
      setDeviceHeading(heading);
    }
  }, []);

  const toggleLiveCompass = async () => {
    if (compassActive) {
      window.removeEventListener("deviceorientationabsolute", handleOrientation as EventListener);
      window.removeEventListener("deviceorientation", handleOrientation);
      setCompassActive(false);
      setDeviceHeading(null);
      return;
    }

    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setStatusMessage(
        "Sensor kompas tidak tersedia di perangkat ini. Gunakan sudut derajat dari arah Utara."
      );
      return;
    }

    const DevOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    if (typeof DevOrient.requestPermission === "function") {
      try {
        const perm = await DevOrient.requestPermission();
        if (perm !== "granted") {
          setStatusMessage("Izin sensor kompas ditolak oleh browser.");
          return;
        }
      } catch {
        setStatusMessage("Gagal meminta izin sensor kompas.");
        return;
      }
    }

    window.addEventListener(
      "deviceorientationabsolute",
      handleOrientation as EventListener
    );
    window.addEventListener("deviceorientation", handleOrientation);
    setCompassActive(true);
    setStatusMessage(
      "Kompas sensor aktif. Putar ponsel perlahan menjauhi benda logam."
    );
  };

  useEffect(() => {
    return () => {
      window.removeEventListener(
        "deviceorientationabsolute",
        handleOrientation as EventListener
      );
      window.removeEventListener("deviceorientation", handleOrientation);
    };
  }, [handleOrientation]);

  // Jika kompas sensor aktif, putar dial sehingga arah Utara mengikuti sensor perangkat
  const dialRotation = deviceHeading !== null ? -deviceHeading : 0;
  const pointerRotation =
    deviceHeading !== null ? qiblaBearing - deviceHeading : qiblaBearing;

  const isAligned =
    deviceHeading !== null &&
    Math.abs(((qiblaBearing - deviceHeading + 540) % 360) - 180) <= 6;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="animate-fade-up">
        <h1
          className="text-2xl font-bold sm:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          Penunjuk Arah Kiblat
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Hitung sudut tepat menuju Ka&apos;bah di Masjidil Haram (21.4225° N,
          39.8262° E) berdasarkan kota atau koordinat GPS Anda.
        </p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        {/* Panel Kompas Visual */}
        <section
          aria-label="Kompas arah kiblat"
          className="animate-fade-up flex flex-col items-center rounded-2xl border p-6 text-center sm:p-8"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: isAligned
              ? "var(--highlight-border)"
              : "var(--border-subtle)",
          }}
        >
          <div className="mb-4 flex items-center gap-2">
            <span
              className="rounded-lg px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: isAligned
                  ? "var(--highlight-bg)"
                  : "var(--bg-surface-muted)",
                color: "var(--text-accent)",
              }}
            >
              {isAligned ? "Menghadap Kiblat" : locationLabel}
            </span>
          </div>

          <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
            {/* Dial Arah Mata Angin */}
            <svg
              viewBox="0 0 260 260"
              className="h-full w-full transition-transform duration-300 ease-out"
              style={{ transform: `rotate(${dialRotation}deg)` }}
              aria-hidden="true"
            >
              <circle
                cx="130"
                cy="130"
                r="118"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="2"
              />
              <circle
                cx="130"
                cy="130"
                r="98"
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />

              {/* Penanda Derajat */}
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
                (deg) => (
                  <line
                    key={deg}
                    x1="130"
                    y1="14"
                    x2="130"
                    y2={deg % 90 === 0 ? "24" : "20"}
                    stroke={deg === 0 ? "#B45309" : "var(--text-secondary)"}
                    strokeWidth={deg % 90 === 0 ? "2.5" : "1.2"}
                    transform={`rotate(${deg} 130 130)`}
                  />
                )
              )}

              <text
                x="130"
                y="42"
                textAnchor="middle"
                fill="#B45309"
                fontSize="14"
                fontWeight="700"
              >
                U
              </text>
              <text
                x="222"
                y="135"
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontSize="13"
                fontWeight="600"
              >
                T
              </text>
              <text
                x="130"
                y="228"
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontSize="13"
                fontWeight="600"
              >
                S
              </text>
              <text
                x="38"
                y="135"
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontSize="13"
                fontWeight="600"
              >
                B
              </text>
            </svg>

            {/* Jarum Penunjuk Arah Ka'bah */}
            <svg
              viewBox="0 0 260 260"
              className="pointer-events-none absolute inset-0 h-full w-full transition-transform duration-300 ease-out"
              style={{ transform: `rotate(${pointerRotation}deg)` }}
              aria-hidden="true"
            >
              <polygon
                points="130,30 140,130 130,118 120,130"
                fill="#065F46"
              />
              <polygon
                points="130,224 138,130 130,142 122,130"
                fill="var(--border-strong)"
              />
              {/* Ikon Ka'bah kecil di ujung jarum */}
              <rect
                x="122"
                y="24"
                width="16"
                height="16"
                rx="3"
                fill="#0F172A"
                stroke="#F4C453"
                strokeWidth="2"
              />
              <circle
                cx="130"
                cy="130"
                r="8"
                fill="#F4C453"
                stroke="#065F46"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          <div className="mt-4 space-y-1">
            <p
              className="text-3xl font-bold tabular-nums"
              style={{ color: "var(--text-primary)" }}
            >
              {qiblaBearing.toFixed(1)}°
            </p>
            <p
              className="text-sm font-semibold"
              style={{ color: "var(--text-accent)" }}
            >
              Arah {cardinalLabel} dari Utara
            </p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Jarak ke Ka&apos;bah: {distanceKm.toLocaleString("id-ID")} km
            </p>
          </div>

          <button
            type="button"
            onClick={toggleLiveCompass}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98]"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <CompassIcon className="h-4 w-4" />
            <span>
              {compassActive
                ? "Matikan Kompas Sensor"
                : "Aktifkan Kompas Sensor (HP)"}
            </span>
          </button>
        </section>

        {/* Panel Pengaturan Lokasi & Panduan */}
        <section
          aria-label="Pengaturan lokasi kiblat"
          className="animate-fade-up space-y-5 rounded-2xl border p-5 sm:p-6"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div>
            <h2
              className="text-lg font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Pilih Lokasi Anda
            </h2>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              Gunakan GPS untuk hasil paling akurat, atau pilih kota terdekat di
              Indonesia.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleUseGps}
              disabled={gpsLoading}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors"
              style={{
                backgroundColor: "var(--bg-surface-muted)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
              }}
            >
              {gpsLoading ? "Mencari Koordinat GPS..." : "Gunakan Lokasi GPS Saya"}
            </button>

            <div>
              <label
                htmlFor="kiblat-kota"
                className="block text-xs font-semibold"
                style={{ color: "var(--text-secondary)" }}
              >
                Atau pilih kota di Indonesia
              </label>
              <select
                id="kiblat-kota"
                value={selectedCity}
                onChange={(e) => handleCityChange(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border px-3 text-sm font-medium"
                style={{
                  backgroundColor: "var(--bg-surface-muted)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="" disabled>
                  Pilih kota...
                </option>
                {INDONESIAN_CITIES.map((city) => (
                  <option key={city.name} value={city.name}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {statusMessage && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border p-3.5 text-xs leading-relaxed sm:text-sm"
              style={{
                backgroundColor: "var(--highlight-bg)",
                borderColor: "var(--highlight-border)",
                color: "var(--text-primary)",
              }}
            >
              {statusMessage}
            </div>
          )}

          <div
            className="rounded-xl border p-4 text-xs leading-relaxed sm:text-sm"
            style={{
              backgroundColor: "var(--bg-surface-muted)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <p
              className="font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Cara Membaca Arah Kiblat
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-4">
              <li>
                Di wilayah Indonesia, arah kiblat umumnya mengarah ke{" "}
                <strong>Barat Laut</strong> (sekitar 291° hingga 295° dari
                Utara).
              </li>
              <li>
                Jika memakai laptop/desktop tanpa sensor kompas, menghadaplah ke
                arah Utara terlebih dahulu, lalu putar ke kiri sekitar{" "}
                <strong>{Math.round(360 - qiblaBearing)}°</strong> menuju Barat
                Laut.
              </li>
              <li>
                Di ponsel, aktifkan tombol <strong>Kompas Sensor</strong> agar
                jarum Ka&apos;bah mengikuti putaran perangkat Anda.
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
