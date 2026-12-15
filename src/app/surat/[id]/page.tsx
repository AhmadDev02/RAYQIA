import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SurahReaderClient } from "@/components/SurahReaderClient";
import { getSuratById, getTafsirById } from "@/lib/equran";
import type { SuratDetail, TafsirItem } from "@/lib/types";

interface SurahPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: SurahPageProps): Promise<Metadata> {
  const { id } = await params;
  const nomor = Number(id);
  if (!Number.isInteger(nomor) || nomor < 1 || nomor > 114) {
    return { title: "Surat Tidak Ditemukan" };
  }

  try {
    const surat = await getSuratById(nomor);
    return {
      title: `QS. ${surat.namaLatin} (${surat.arti})`,
      description: `Baca surat ${surat.namaLatin} lengkap ${surat.jumlahAyat} ayat dengan teks Arab, latin, terjemahan Indonesia, tafsir, dan audio murottal.`,
    };
  } catch {
    return { title: `Surat ke-${nomor}` };
  }
}

export default async function SurahPage({ params }: SurahPageProps) {
  const { id } = await params;
  const nomor = Number(id);

  if (!Number.isInteger(nomor) || nomor < 1 || nomor > 114) {
    notFound();
  }

  let surat: SuratDetail | null = null;
  let tafsirList: TafsirItem[] = [];
  let errorMsg: string | null = null;

  try {
    const [suratData, tafsirResult] = await Promise.allSettled([
      getSuratById(nomor),
      getTafsirById(nomor),
    ]);

    if (suratData.status === "fulfilled") {
      surat = suratData.value;
    } else {
      throw suratData.reason;
    }

    if (tafsirResult.status === "fulfilled") {
      tafsirList = tafsirResult.value.tafsir ?? [];
    }
  } catch (err) {
    errorMsg =
      err instanceof Error
        ? err.message
        : "Gagal mengambil data surat dari EQuran.id.";
  }

  if (!surat) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div
          role="alert"
          className="rounded-2xl border p-8"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          <h1
            className="text-xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Surat belum dapat dimuat
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
            {errorMsg}
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            Kembali ke Daftar Surat
          </Link>
        </div>
      </div>
    );
  }

  return <SurahReaderClient surat={surat} tafsirList={tafsirList} />;
}
