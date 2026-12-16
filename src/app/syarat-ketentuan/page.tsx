import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Ketentuan penggunaan layanan web Al-Quran digital RAYQIA.",
};

export default function SyaratKetentuanPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm">
        <Link
          href="/"
          className="font-semibold underline-offset-4 hover:underline"
          style={{ color: "var(--text-accent)" }}
        >
          Kembali ke Beranda
        </Link>
      </nav>

      <article
        className="space-y-6 rounded-2xl border p-6 sm:p-8"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <header className="border-b pb-4" style={{ borderColor: "var(--border-subtle)" }}>
          <h1
            className="text-2xl font-bold sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            Syarat & Ketentuan
          </h1>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>
            Terakhir diperbarui: 16 Desember 2026
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            1. Tujuan Penggunaan
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            RAYQIA disediakan secara gratis untuk membantu umat Muslim membaca
            Al-Quran, mempelajari tafsir, mendengarkan murottal, membaca doa
            harian, mengecek jadwal shalat, dan menentukan arah kiblat.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            2. Keakuratan Konten & Verifikasi
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Seluruh teks Al-Quran, terjemahan, tafsir, doa, dan jadwal shalat
            diambil langsung dari API publik EQuran.id. Apabila Anda menemukan
            kekeliruan penulisan atau ketidaksesuaian jadwal, silakan merujuk ke
            mushaf cetak resmi Kementerian Agama RI atau sumber otoritatif
            setempat.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            3. Penggunaan Penunjuk Arah Kiblat
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Fitur kompas sensor bergantung pada kalibrasi perangkat keras
            masing-masing ponsel dan dapat terpengaruh oleh medan magnet atau
            benda logam di sekitar Anda. Pastikan kompas dikalibrasi dengan
            benar sebelum digunakan.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            4. Ketersediaan Layanan
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Layanan ini disediakan sebagaimana adanya. Ketersediaan audio
            murottal dan data waktu nyata bergantung pada koneksi internet serta
            layanan penyedia API eksternal (EQuran.id).
          </p>
        </section>
      </article>
    </div>
  );
}
