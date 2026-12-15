import {
  API_DOA_URL,
  API_SHALAT_URL,
  API_V2_URL,
  API_VECTOR_URL,
} from "./constants";
import type {
  DoaItem,
  ShalatSchedule,
  SuratDetail,
  SuratSummary,
  SuratTafsir,
  VectorSearchResponse,
} from "./types";

interface EquranV2Envelope<T> {
  code: number;
  message: string;
  data: T;
}

const ONE_DAY_SECONDS = 86400;
const ONE_HOUR_SECONDS = 3600;

export async function getAllSurat(): Promise<SuratSummary[]> {
  const res = await fetch(`${API_V2_URL}/surat`, {
    next: { revalidate: ONE_DAY_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat daftar surat (${res.status})`);
  }

  const json = (await res.json()) as EquranV2Envelope<SuratSummary[]>;
  return json.data ?? [];
}

export async function getSuratById(id: number): Promise<SuratDetail> {
  const res = await fetch(`${API_V2_URL}/surat/${id}`, {
    next: { revalidate: ONE_DAY_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat surat nomor ${id} (${res.status})`);
  }

  const json = (await res.json()) as EquranV2Envelope<SuratDetail>;
  return json.data;
}

export async function getTafsirById(id: number): Promise<SuratTafsir> {
  const res = await fetch(`${API_V2_URL}/tafsir/${id}`, {
    next: { revalidate: ONE_DAY_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat tafsir surat nomor ${id} (${res.status})`);
  }

  const json = (await res.json()) as EquranV2Envelope<SuratTafsir>;
  return json.data;
}

export async function getAllDoa(filters?: {
  grup?: string;
  tag?: string;
}): Promise<DoaItem[]> {
  const url = new URL(API_DOA_URL);
  if (filters?.grup) url.searchParams.set("grup", filters.grup);
  if (filters?.tag) url.searchParams.set("tag", filters.tag);

  const res = await fetch(url.toString(), {
    next: { revalidate: ONE_DAY_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat daftar doa (${res.status})`);
  }

  const json = (await res.json()) as {
    status?: string;
    data?: DoaItem[];
  };
  return json.data ?? [];
}

export async function getShalatProvinces(): Promise<string[]> {
  const res = await fetch(`${API_SHALAT_URL}/provinsi`, {
    next: { revalidate: ONE_DAY_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat daftar provinsi (${res.status})`);
  }

  const json = (await res.json()) as EquranV2Envelope<string[]>;
  return json.data ?? [];
}

export async function getShalatCities(provinsi: string): Promise<string[]> {
  const url = new URL(`${API_SHALAT_URL}/kabkota`);
  url.searchParams.set("provinsi", provinsi);

  const res = await fetch(url.toString(), {
    next: { revalidate: ONE_DAY_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat daftar kabupaten/kota (${res.status})`);
  }

  const json = (await res.json()) as EquranV2Envelope<string[]>;
  return json.data ?? [];
}

export async function getShalatSchedule(params: {
  provinsi: string;
  kabkota: string;
  bulan?: number;
  tahun?: number;
}): Promise<ShalatSchedule> {
  const url = new URL(API_SHALAT_URL);
  url.searchParams.set("provinsi", params.provinsi);
  url.searchParams.set("kabkota", params.kabkota);
  if (params.bulan) url.searchParams.set("bulan", String(params.bulan));
  if (params.tahun) url.searchParams.set("tahun", String(params.tahun));

  const res = await fetch(url.toString(), {
    next: { revalidate: ONE_HOUR_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat jadwal shalat (${res.status})`);
  }

  const json = (await res.json()) as EquranV2Envelope<ShalatSchedule>;
  return json.data;
}

export async function searchVector(params: {
  cari: string;
  batas?: number;
  tipe?: string[];
  skorMin?: number;
}): Promise<VectorSearchResponse> {
  const res = await fetch(API_VECTOR_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      cari: params.cari,
      batas: params.batas ?? 12,
      ...(params.tipe && params.tipe.length > 0 ? { tipe: params.tipe } : {}),
      ...(params.skorMin !== undefined ? { skorMin: params.skorMin } : {}),
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Pencarian gagal diproses (${res.status})`);
  }

  return (await res.json()) as VectorSearchResponse;
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}
