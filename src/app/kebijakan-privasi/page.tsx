import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Informasi mengenai pengelolaan data lokal, lokasi GPS, dan privasi pengguna pada aplikasi web RAYQIA.",
};

export default function KebijakanPrivasiPage() {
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
            Kebijakan Privasi
          </h1>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>
            Terakhir diperbarui: 16 Desember 2026
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            1. Tanpa Akun & Tanpa Pelacakan Pribadi
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            RAYQIA dapat digunakan secara langsung tanpa pendaftaran akun, tanpa
            login, dan tanpa pengumpulan identitas pribadi seperti nama, alamat
            email, atau nomor telepon.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            2. Penyimpanan Lokal Browser (localStorage)
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Preferensi baca Anda (tema Terang/Sepia/Gelap, ukuran huruf Arab,
            pilihan Qari, riwayat Terakhir Dibaca, ayat yang disimpan/bookmark,
            serta kota jadwal shalat) disimpan secara lokal di perangkat Anda
            melalui <code>localStorage</code> browser dan tidak dikirim ke server
            pihak ketiga.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            3. Akses Lokasi GPS & Sensor Kompas
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Pada halaman <strong>Arah Kiblat</strong>, izin lokasi GPS dan
            sensor orientasi perangkat bersifat opsional dan hanya digunakan
            langsung di browser Anda untuk menghitung sudut arah menuju
            Ka&apos;bah. Koordinat Anda tidak direkam atau disimpan di server
            mana pun.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            4. Permintaan ke Layanan API Publik
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Untuk menampilkan teks Al-Quran, tafsir, doa, jadwal shalat, serta
            pencarian ayat, aplikasi melakukan permintaan data ke layanan publik
            EQuran.id API v2 dan audio CDN resmi EQuran.id.
          </p>
        </section>
      </article>
    </div>
  );
}
