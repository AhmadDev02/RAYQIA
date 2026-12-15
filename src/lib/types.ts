export type QariId = "01" | "02" | "03" | "04" | "05" | "06";

export type AudioMap = Record<QariId, string>;

export interface SuratSummary {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: "Mekah" | "Madinah" | string;
  arti: string;
  deskripsi: string;
  audioFull: AudioMap;
}

export interface AyatItem {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: AudioMap;
}

export interface SuratNavigation {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
}

export interface SuratDetail extends SuratSummary {
  ayat: AyatItem[];
  suratSelanjutnya: SuratNavigation | false;
  suratSebelumnya: SuratNavigation | false;
}

export interface TafsirItem {
  ayat: number;
  teks: string;
}

export interface SuratTafsir extends SuratSummary {
  tafsir: TafsirItem[];
  suratSelanjutnya: SuratNavigation | false;
  suratSebelumnya: SuratNavigation | false;
}

export interface DoaItem {
  id: number;
  grup: string;
  nama: string;
  ar: string;
  tr: string;
  idn: string;
  tentang: string;
  tag: string[];
}

export interface ShalatDay {
  tanggal: number;
  tanggal_lengkap: string;
  hari: string;
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

export interface ShalatSchedule {
  provinsi: string;
  kabkota: string;
  bulan: number;
  tahun: number;
  bulan_nama: string;
  jadwal: ShalatDay[];
}

export interface VectorSearchItem {
  tipe: "surat" | "ayat" | "tafsir" | "doa" | string;
  skor?: number;
  data: Record<string, unknown>;
}

export interface VectorSearchResponse {
  status: string;
  cari: string;
  jumlah: number;
  hasil: VectorSearchItem[];
}

export type ReadingTheme = "light" | "sepia" | "dark";

export interface LastReadState {
  suratNomor: number;
  namaLatin: string;
  namaArab: string;
  ayatNomor: number;
  updatedAt: string;
}

export interface BookmarkAyat {
  suratNomor: number;
  namaLatin: string;
  ayatNomor: number;
  teksArab: string;
  teksIndonesia: string;
  savedAt: string;
}
