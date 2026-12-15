import { NextResponse } from "next/server";
import { getShalatCities, getShalatSchedule } from "@/lib/equran";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode");
  const provinsi = searchParams.get("provinsi") || "";

  if (!provinsi) {
    return NextResponse.json(
      { error: "Parameter provinsi wajib diisi." },
      { status: 400 }
    );
  }

  try {
    if (mode === "kabkota") {
      const cities = await getShalatCities(provinsi);
      return NextResponse.json({ data: cities });
    }

    const kabkota = searchParams.get("kabkota") || "";
    if (!kabkota) {
      return NextResponse.json(
        { error: "Parameter kabkota wajib diisi." },
        { status: 400 }
      );
    }

    const bulan = Number(searchParams.get("bulan")) || undefined;
    const tahun = Number(searchParams.get("tahun")) || undefined;
    const schedule = await getShalatSchedule({
      provinsi,
      kabkota,
      bulan,
      tahun,
    });
    return NextResponse.json({ data: schedule });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal mengambil jadwal shalat.",
      },
      { status: 502 }
    );
  }
}
